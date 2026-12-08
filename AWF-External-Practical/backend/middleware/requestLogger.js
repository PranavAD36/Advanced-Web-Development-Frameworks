module.exports = (req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`[METHOD] ${req.method} [PATH] ${req.originalUrl} [STATUS] ${res.statusCode} [RESPONSE-TIME ${ms.toFixed(2)} ms]`);
  });
  next();
};
