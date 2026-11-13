export function meHandler(req, res) {
  return res.status(200).send(req.user)
}

export function healthHandler(_req, res) {
  return res.status(200).send({ status: "ok" })
}
