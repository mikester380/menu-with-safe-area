import React from "react";
import Actions from "./components/actions";
import _s from "./app.module.scss";
import * as CheckBoxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

function App() {
  const [showSafeArea, setShowSafeArea] = React.useState(true);

  return (
    <div className={_s.app}>
      <Actions showSafeArea={showSafeArea} />
      <div className={_s.checkbox}>
        <CheckBoxPrimitive.Root
          onClick={() => setShowSafeArea(!showSafeArea)}
          checked={showSafeArea}
          className={_s.box}
        >
          <CheckBoxPrimitive.Indicator className={_s.checkboxIndicator}>
            <Check className={_s.checkboxIndicatorIcon} />
          </CheckBoxPrimitive.Indicator>
        </CheckBoxPrimitive.Root>
        <label htmlFor="checkbox">Show safe triangle</label>
      </div>
    </div>
  );
}

export default App;
