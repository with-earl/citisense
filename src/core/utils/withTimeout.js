// Reject a request that takes too long, so screens can show an error with
// Try again instead of loading forever.
export function withTimeout(promise, ms = 10000, message = 'This took too long to load.') {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
