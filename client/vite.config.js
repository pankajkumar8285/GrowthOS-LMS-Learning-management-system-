import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  theme: {
     extend: {
       fontFamily: {
         cormorant: ["'Cormorant Garamond'", "serif"],
         dm: ["'DM Sans'", "sans-serif"],
       },
       keyframes: {
         scrollPulse: {
           "0%, 100%": { opacity: "0.4" },
           "50%": { opacity: "1" },
         },
       },
       animation: {
         scrollPulse: "scrollPulse 2s ease-in-out infinite",
       },
     },
   },
 
});
