// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { createBrowserRouter, Navigate } from "react-router-dom";

import { Root } from "./root";
import { CompetitionDashboard } from "./CompetitionDashboard";


export const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    children: [
      {
        path: "/",
        element: <Navigate to="competitions" replace />,
      },
      {
        path: "competitions",
        element: <CompetitionDashboard />,
      },
      // {
      //   path: "escrows",
      //   element: <EscrowDashboard />,
      // },
      // {
      //   path: "locked",
      //   element: <LockedDashboard />,
      // },
    ],
  },
]);
