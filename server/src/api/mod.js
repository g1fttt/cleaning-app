import zod from "zod"

export const NonEmptyStringSchema = zod.string().trim().min(1)
export const NameSchema = NonEmptyStringSchema.max(64)

export function meHandler(req, res) {
  return res.status(200).send(req.user)
}

export function healthHandler(_req, res) {
  return res.status(200).send({ status: "ok" })
}
