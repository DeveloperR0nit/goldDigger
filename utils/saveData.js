export async function saveData(req, res, dirname, fs, path) {
  let body = ``;
  for await (const chunk of req) {
    body += chunk;
  }
  await fs.appendFile(
    path.join(dirname, "purchaseData.txt"),
    JSON.parse(body),
    "utf8",
  );
  res.statusCode = 200;
  res.end();
}
