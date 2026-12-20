import React from "react";
import { registerRoot } from "remotion";
import { Ia3AnimarRoot } from "./index";
// Standalone entry so this film renders even while another project breaks the main bundle.
registerRoot(() => <Ia3AnimarRoot />);
