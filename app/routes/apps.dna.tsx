import {
  Outlet,
  useLoaderData,
  type LoaderFunctionArgs,
} from "react-router";
import { AppProxyProvider } from "@shopify/shopify-app-react-router/react";

import { authenticate } from "../shopify.server";

export async function loader({
  request,
}: LoaderFunctionArgs) {
  const url = new URL(request.url);
  console.log("APP PROXY SHOP:", url.searchParams.get("shop"));
  console.log("APP PROXY PATH PREFIX:", url.searchParams.get("path_prefix"));

  await authenticate.public.appProxy(request);

  const appUrl = process.env.SHOPIFY_APP_URL;

  if (!appUrl) {
    throw new Response(
      "SHOPIFY_APP_URL is not configured.",
      { status: 500 },
    );
  }

  return {
    appUrl,
    shop: url.searchParams.get("shop"),
    loggedInCustomerId:
      url.searchParams.get("logged_in_customer_id") || null,
    pathPrefix: url.searchParams.get("path_prefix"),
  };
}

export interface FloDnaProxyContext {
  shop: string | null;
  loggedInCustomerId: string | null;
  pathPrefix: string | null;
}

export default function FloDnaProxyLayout() {
  const {
    appUrl,
    shop,
    loggedInCustomerId,
    pathPrefix,
  } = useLoaderData<typeof loader>();

  const context: FloDnaProxyContext = {
    shop,
    loggedInCustomerId,
    pathPrefix,
  };

  return (
    <AppProxyProvider appUrl={appUrl}>
      <Outlet context={context} />
    </AppProxyProvider>
  );
}
