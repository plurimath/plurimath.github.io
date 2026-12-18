import type { APIRoute } from 'astro';
import { loadSymbols } from '../lib/symbols';

/**
 * Static JSON payload for the symbols page: all symbols in the compact
 * row format, emitted once at build time (`/symbols-data.json`). The page
 * renders the first page of rows as HTML and filters/paginates the rest
 * from this payload, so the HTML is not tens of thousands of DOM nodes.
 */
export const GET: APIRoute = () => {
  const rows = loadSymbols();
  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
