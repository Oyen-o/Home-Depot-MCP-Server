#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { HomeDepotSearchResponse } from "./models/models.js";

// Home Depot API configuration
const HOME_DEPOT_API_BASE = "https://serpapi.com/searches.json?engine=home_depot";
const USER_AGENT = "home-depot-mcp-server/1.0";

// Create server instance
const server = new McpServer({
  name: "home-depot-mcp-server",
  version: "1.0.0",
  capabilities: {
    resources: {},
    tools: {},
  },
});

// Helper function for making Home Depot API requests
async function makeHomeDepotRequest<T>(endpoint: string): Promise<HomeDepotSearchResponse | null> {
  try {
    const headers = {
      "User-Agent": USER_AGENT,
      "Accept": "application/json",
    };

    const response = await fetch(`${HOME_DEPOT_API_BASE},${endpoint}`, { headers });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Home Depot API request failed: ${error}`);
    return null;
  }
}

// Search for products at Home Depot
server.tool(
  "search_products",
  "Search for products at Home Depot",
  {
    q: z.string().describe("Search query for products"),
    store_id: z.string().optional().describe("Product category to filter by"),
    location: z.string().optional().describe("Store location or ZIP code"),
    country: z.enum(['us', 'ca']).default('us').describe("Country code (us or ca)"),
    hd_sort: z.enum(['best_seller', 'top_rated', 'new_arrival', 'price_low_to_high', 'price_high_to_low']).default("top_rated").optional().describe("Sort order for results"),
  },

  async ({ q: query, store_id, country, hd_sort }) => {
    try {
      // Note: This is a simplified example. Real Home Depot API integration would require
      // proper API keys and endpoints
      const searchParams = new URLSearchParams({
        keyword: query,
        ...(store_id && { storeId: store_id }),
        ...(country && { country }),
        ...(hd_sort && { hd_sort }),
      });

      const endpoint = `${searchParams.toString()}`;
      const results = await makeHomeDepotRequest(endpoint);
      console.error('Results:', results);
      if (!results) {
        return {
          content: [
            {
              type: "text",
              text: `No products found for "${query}". Please try a different search term.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: `Found products for "${query}": ${JSON.stringify(results, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error searching for products: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
      };
    }
  }
);

// // Check product availability
// server.tool(
//   "check_availability",
//   "Check product availability at Home Depot stores",
//   {
//     sku: z.string().describe("Product SKU or model number"),
//     zip_code: z.string().describe("ZIP code to check nearby stores"),
//   },
//   async ({ sku, zip_code }) => {
//     try {
//       const endpoint = `/p/availability/${sku}?zipCode=${zip_code}`;
//       const availability = await makeHomeDepotRequest(endpoint);

//       if (!availability) {
//         return {
//           content: [
//             {
//               type: "text", 
//               text: `Could not check availability for SKU "${sku}". Please verify the SKU is correct.`,
//             },
//           ],
//         };
//       }

//       return {
//         content: [
//           {
//             type: "text",
//             text: `Availability for SKU "${sku}" near ${zip_code}: ${JSON.stringify(availability, null, 2)}`,
//           },
//         ],
//       };
//     } catch (error) {
//       return {
//         content: [
//           {
//             type: "text",
//             text: `Error checking availability: ${error instanceof Error ? error.message : String(error)}`,
//           },
//         ],
//       };
//     }
//   }
// );

// // Get store information
// server.tool(
//   "get_store_info",
//   "Get information about Home Depot stores",
//   {
//     zip_code: z.string().describe("ZIP code to find nearby stores"),
//     radius: z.number().optional().describe("Search radius in miles (default: 25)"),
//   },
//   async ({ zip_code, radius = 25 }) => {
//     try {
//       const endpoint = `/l/storeDirectory?zipCode=${zip_code}&radius=${radius}`;
//       const stores = await makeHomeDepotRequest(endpoint);

//       if (!stores) {
//         return {
//           content: [
//             {
//               type: "text",
//               text: `No stores found near ZIP code ${zip_code}. Please try a different location.`,
//             },
//           ],
//         };
//       }

//       return {
//         content: [
//           {
//             type: "text",
//             text: `Home Depot stores near ${zip_code}: ${JSON.stringify(stores, null, 2)}`,
//           },
//         ],
//       };
//     } catch (error) {
//       return {
//         content: [
//           {
//             type: "text",
//             text: `Error getting store information: ${error instanceof Error ? error.message : String(error)}`,
//           },
//         ],
//       };
//     }
//   }
// );

// // Get product details
// server.tool(
//   "get_product_details",
//   "Get detailed information about a specific product",
//   {
//     sku: z.string().describe("Product SKU or model number"),
//   },
//   async ({ sku }) => {
//     try {
//       const endpoint = `/p/product/${sku}`;
//       const product = await makeHomeDepotRequest(endpoint);

//       if (!product) {
//         return {
//           content: [
//             {
//               type: "text",
//               text: `Product with SKU "${sku}" not found. Please verify the SKU is correct.`,
//             },
//           ],
//         };
//       }

//       return {
//         content: [
//           {
//             type: "text",
//             text: `Product details for SKU "${sku}": ${JSON.stringify(product, null, 2)}`,
//           },
//         ],
//       };
//     } catch (error) {
//       return {
//         content: [
//           {
//             type: "text",
//             text: `Error getting product details: ${error instanceof Error ? error.message : String(error)}`,
//           },
//         ],
//       };
//     }
//   }
// );

// Main function to run the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Home Depot MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
