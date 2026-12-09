// Legacy duplicate of src/lib/api.js. Every page imports the client from
// src/lib/api.js, so this file simply re-exports it to keep a single axios
// instance (and therefore a single auth interceptor).
export { default, TOKEN_KEY, apiError } from "./lib/api";
