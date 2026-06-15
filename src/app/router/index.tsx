import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { GeneratorPage } from "../../pages/GeneratorPage";
import { LandingPage } from "../../pages/LandingPage";
import { CardEmbedPage } from "../../pages/CardEmbedPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/generator",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <GeneratorPage />,
      }
    ],
  },
  {
    path: "card/:cardType",
    element: <CardEmbedPage />,
  }
]);
