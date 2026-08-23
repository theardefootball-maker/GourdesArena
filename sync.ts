import { Router, type IRouter } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router: IRouter = Router();
const connectors = new ReplitConnectors();
const tablePath = "/rest/v1/gourdearena_state";

router.get("/gourdearena/state", async (req, res) => {
  try {
    const response = await connectors.proxy(
      "supabase",
      `${tablePath}?select=state&key=eq.singleton&limit=1`,
      { method: "GET" },
    );
    const body = await response.json();
    if (!response.ok) {
      req.log.error({ status: response.status, body }, "Supabase state read failed");
      return res.status(502).json({ error: "Supabase state read failed", details: body });
    }
    return res.json(Array.isArray(body) && body[0]?.state ? body[0].state : null);
  } catch (error) {
    req.log.error({ error }, "State read failed");
    return res.status(502).json({ error: "State read failed" });
  }
});

router.put("/gourdearena/state", async (req, res) => {
  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({ error: "A state object is required" });
  }

  try {
    const response = await connectors.proxy("supabase", tablePath, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify({ key: "singleton", state: req.body }),
    });
    const body = await response.json();
    if (!response.ok) {
      req.log.error({ status: response.status, body }, "Supabase state write failed");
      return res.status(502).json({ error: "Supabase state write failed", details: body });
    }
    return res.json(Array.isArray(body) ? body[0]?.state ?? req.body : req.body);
  } catch (error) {
    req.log.error({ error }, "State write failed");
    return res.status(502).json({ error: "State write failed" });
  }
});

export default router;