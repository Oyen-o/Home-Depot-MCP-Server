#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { CountryOptions, HdSortOptions, SearchParameters } from "./models/models.js";
import { getJson }  from "serpapi";

// Home Depot API configuration
const HOME_DEPOT_API_BASE = "https://serpapi.com/searches.json";
const USER_AGENT = "home-depot-mcp-server/1.0";
// Create server instance
const server = new McpServer({
    name: "home-depot-mcp-server",
    version: "1.0.0",
    capabilities: {
        tools: {},
    },
});
// Helper function for making Home Depot API requests
async function makeHomeDepotRequest(params: SearchParameters): Promise<any> {
    try {

      const response =  getJson({...params},(e:any)=>{
        if (e) {
          console.error('Error fetching from Home Depot API:', e);
        }
      });
      if (!response) {
          throw new Error(`Failed to fetch data from Home Depot API`);
      }
      console.error('API Response:', response);
      return response;
    }
    catch (error) {
        console.error(`Home Depot API request failed: ${error}`);
        return null;
    }
}

// Search for products at Home Depot
server.tool("search_products", "Search for products at Home Depot", {
    q: z.string().describe("Search query for products"),
    api_key: z.string().describe("SerpAPI API key"),
    store_id: z.string().optional().describe("Product category to filter by"),
    delivery_zip: z.string().optional().describe("Store location or ZIP code"),
    country: z.enum(['us', 'ca']).default('us').describe("Country code (us or ca)"),
    hd_sort: z.enum(['best_seller', 'top_rated', 'new_arrival', 'price_low_to_high', 'price_high_to_low']).default("top_rated").optional().describe("Sort order for results"),
}, async ({ q, store_id, delivery_zip, country, hd_sort, api_key }) => {
    try {
      const params: Partial<SearchParameters> = {
          engine: 'home_depot',
          api_key: api_key,
          q: q,
          country: country as CountryOptions,
      }
      if (delivery_zip) params.delivery_zip = delivery_zip;
      if (store_id) params.store_id = store_id;
      if (hd_sort) params.hd_sort = hd_sort as HdSortOptions


      const results = await makeHomeDepotRequest(params as SearchParameters);
      console.error('Results:', results);
      if (!results) {
        return {
          content: [
            {
              type: "text",
              text: `No products found for "${q}". Please try a different search term.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: `Found products for "${q}": ${JSON.stringify(results, null, 2)}`,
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
