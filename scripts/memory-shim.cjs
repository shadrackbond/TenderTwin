// Some restricted containers do not expose libuv's resident-set-size metric.
// Keep normal Node.js behavior everywhere else and provide a conservative
// fallback only when the native call is unavailable.
try {
  process.memoryUsage();
} catch (error) {
  if (error && error.code === "ENOENT") {
    const fallback = function memoryUsage() {
      return {
        rss: 128 * 1024 * 1024,
        heapTotal: 96 * 1024 * 1024,
        heapUsed: 64 * 1024 * 1024,
        external: 0,
        arrayBuffers: 0,
      };
    };
    fallback.rss = () => 128 * 1024 * 1024;
    process.memoryUsage = fallback;
  } else {
    throw error;
  }
}
