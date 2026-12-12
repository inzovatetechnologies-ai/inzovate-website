import type { CloudflareEnv } from "./functions/_lib/emailHelpers";
import {
  onRequestOptions as sendEmailOptions,
  onRequestPost as sendEmailPost,
} from "./functions/api/send-email";
import {
  onRequestOptions as sendTrialOptions,
  onRequestPost as sendTrialPost,
} from "./functions/api/send-trial-emails";

export interface WorkerEnv extends CloudflareEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    if (pathname === "/api/send-email") {
      if (request.method === "OPTIONS") {
        return sendEmailOptions({ request, env });
      }
      if (request.method === "POST") {
        return sendEmailPost({ request, env });
      }
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (pathname === "/api/send-trial-emails") {
      if (request.method === "OPTIONS") {
        return sendTrialOptions({ request, env });
      }
      if (request.method === "POST") {
        return sendTrialPost({ request, env });
      }
      return new Response("Method Not Allowed", { status: 405 });
    }

    return env.ASSETS.fetch(request);
  },
};
