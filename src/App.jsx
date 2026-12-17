import { useState } from "react";
import { Box, Chip, Container, CssBaseline, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { orders, categories, statuses } from "./data.js";

const COLORS = { Completed: "#2e7d32", Processing: "#0288d1", Pending: "#ed6c02", Cancelled: "#d32f2f" };
const money = (n) => `₹${n.toLocaleString("en-IN")}`;
const grid = (min) => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap: 2, my: 2 });

export default function App() {
  const [filter, setFilter] = useState({ from: "", to: "", category: "All", status: "All" });
  const change = (e) => setFilter({ ...filter, [e.target.name]: e.target.value });

  const rows = orders.filter(
    (o) =>
      (!filter.from || o.date >= filter.from) &&
      (!filter.to || o.date <= filter.to) &&
      (filter.category === "All" || o.category === filter.category) &&
      (filter.status === "All" || o.status === filter.status)
  );

  // Cancelled orders do not count towards revenue or sales
  const valid = rows.filter((o) => o.status !== "Cancelled");
  const widgets = {
    Revenue: money(valid.reduce((s, o) => s + o.amount, 0)),
    "Sales (items sold)": valid.reduce((s, o) => s + o.quantity, 0),
    Orders: rows.length,
    Customers: new Set(rows.map((o) => o.customer)).size,
  };

  const months = {};
  valid.forEach((o) => {
    const m = o.date.slice(0, 7);
    months[m] ??= { month: m, revenue: 0, sales: 0 };
    months[m].revenue += o.amount;
    months[m].sales += o.quantity;
  });
  const pie = statuses.map((name) => ({ name, value: rows.filter((o) => o.status === name).length })).filter((d) => d.value);
  const recent = [...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  const dateField = (name, label) => (
    <TextField name={name} label={label} type="date" value={filter[name]} onChange={change} InputLabelProps={{ shrink: true }} />
  );
  const selectField = (name, label, options) => (
    <TextField name={name} label={label} select value={filter[name]} onChange={change}>
      {["All", ...options].map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
    </TextField>
  );
  const chart = (title, content) => (
    <Paper sx={{ p: 2, minWidth: 0 }}>
      <Typography variant="h6">{title}</Typography>
      <ResponsiveContainer width="100%" height={260}>{content}</ResponsiveContainer>
    </Paper>
  );

  return (
    <Container sx={{ py: 3 }}>
      <CssBaseline />
      <Typography variant="h4" component="h1">Order Dashboard</Typography>
      <Box sx={grid(200)}>
        {dateField("from", "From date")}
        {dateField("to", "To date")}
        {selectField("category", "Category", categories)}
        {selectField("status", "Status", statuses)}
      </Box>
      <Box sx={grid(200)}>
        {Object.entries(widgets).map(([label, value]) => (
          <Paper key={label} sx={{ p: 2 }}>
            <Typography color="text.secondary">{label}</Typography>
            <Typography variant="h5">{value}</Typography>
          </Paper>
        ))}
      </Box>
      <Box sx={grid(350)}>
        {chart("Revenue and sales trend",
          <LineChart data={Object.values(months)}>
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line yAxisId="left" dataKey="revenue" name="Revenue (₹)" stroke="#1976d2" />
            <Line yAxisId="right" dataKey="sales" name="Sales (items)" stroke="#7b1fa2" />
          </LineChart>
        )}
        {chart("Order status",
          <PieChart>
            <Pie data={pie} dataKey="value" nameKey="name" outerRadius={85}>
              {pie.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )}
      </Box>
      <Typography variant="h6">Recent orders</Typography>
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>{["Order ID", "Date", "Customer", "Category", "Amount", "Status"].map((h) => <TableCell key={h}>{h}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {recent.map((o) => (
              <TableRow key={o.id}>
                <TableCell>{o.id}</TableCell>
                <TableCell>{o.date}</TableCell>
                <TableCell>{o.customer}</TableCell>
                <TableCell>{o.category}</TableCell>
                <TableCell>{money(o.amount)}</TableCell>
                <TableCell><Chip size="small" label={o.status} sx={{ bgcolor: COLORS[o.status], color: "#fff" }} /></TableCell>
              </TableRow>
            ))}
            {recent.length === 0 && <TableRow><TableCell colSpan={6}>No orders match these filters.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}
