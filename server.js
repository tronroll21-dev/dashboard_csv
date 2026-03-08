require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

// --- Generic CSV to JSON reader (UTF-16 LE) ---
function readCsvToJson(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf16le');
  const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length === 0) return [];
  const headers = lines[0].split(',');
  return lines.slice(1).map(line => {
    const values = line.split(',');
    const obj = {};
    headers.forEach((header, i) => {
      obj[header.trim()] = values[i] ? values[i].trim() : null;
    });
    return obj;
  });
}

const csvDir = path.join(__dirname, 'csv');
const QUERY = readCsvToJson(path.join(csvDir, 'cur_month_deliveries.csv'));
const QUERY_ARRIVALS = readCsvToJson(path.join(csvDir, 'upcoming_arrivals.csv'));
const QUERY_RECENT_ORDERS = readCsvToJson(path.join(csvDir, 'recent_orders.csv'));
const QUERY_RECENT_QUOTES = readCsvToJson(path.join(csvDir, 'recent_quotes.csv'));
const QUERY_SALES_REPS = readCsvToJson(path.join(csvDir, 'sales_reps.csv'));
const QUERY_CONTRACT_AMOUNT = readCsvToJson(path.join(csvDir, 'contract_amount.csv'));
const QUERY_QUOTE_PREVIEW = readCsvToJson(path.join(csvDir, 'quote_preview.csv'));
const QUERY_RECENT_UPCOMING_EVENTS = readCsvToJson(path.join(csvDir, 'recent_upcoming_events.csv'));

// --- Combined data for index.html ---
const combinedData = {
  curMonthDeliveries: QUERY,
  upcomingArrivals: QUERY_ARRIVALS,
  recentOrders: QUERY_RECENT_ORDERS,
  recentQuotes: QUERY_RECENT_QUOTES,
  salesReps: QUERY_SALES_REPS,
  contractAmount: QUERY_CONTRACT_AMOUNT,
  quotePreview: QUERY_QUOTE_PREVIEW,
  quotePreviewDetails: QUERY_QUOTE_PREVIEW_DETAILS,
  recentUpcomingEvents: QUERY_RECENT_UPCOMING_EVENTS
};

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  if (!fs.existsSync(indexPath)) return res.status(404).send('index.html not found');
  let html = fs.readFileSync(indexPath, 'utf8');
  const scriptTag = `<script>window.DASHBOARD_DATA = ${JSON.stringify(combinedData)};</script>`;
  html = html.replace('</title>', `</title>${scriptTag}`);
  res.send(html);
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  const instance = process.env.DB_INSTANCE ? `\\${process.env.DB_INSTANCE}` : '';
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Connecting to SQL Server: ${DB_CONFIG.server}${instance} / ${DB_CONFIG.database}`);
});