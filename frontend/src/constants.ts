// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

import { p } from "framer-motion/client";

// You can choose a different env (e.g. using a .env file, or a predefined list)
/** @ts-ignore */

// import competitionContract from "../../api/competition-contract.json";


export enum QueryKey {
  Locked = "locked",
  Escrow = "escrow",
  Competition = "competition",
  GetOwnedObjects = "getOwnedObjects",
}

const competitionContract = process.env.MY_JSON as unknown as {
  packageId: string;
};

export const CONSTANTS = {
  competitionContract: {
    ...competitionContract,
    lockedType: `${competitionContract.packageId}::competitions::competitions`,
    // lockedKeyType: `${escrowContract.packageId}::lock::Key`,
    // lockedObjectDFKey: `${escrowContract.packageId}::lock::LockedObjectKey`,
  },
  apiEndpoint: "http://localhost:5678/",
};
