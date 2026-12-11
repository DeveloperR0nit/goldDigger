export function serveLiveData(res, defPrice) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  setInterval(() => {
    const updatedPrice = defPrice + Math.round(Math.random() * 1002 - 500);
    res.write(
      `data:${JSON.stringify({ event: "price-update", price: updatedPrice })}\n\n`,
    );
  }, 5000);
}
