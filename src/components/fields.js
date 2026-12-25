import { React, jsxRuntime as ui } from "../vendor/icons.js";
export function CheckedField({ hint, ...props }) {
  const [invalid, setInvalid] = React.useState(false);
  const id = React.useId();
  const check = (event) => setInvalid(!event.currentTarget.validity.valid);
  return ui.jsxs(React.Fragment, {
    children: [
      ui.jsx("input", {
        ...props,
        "aria-invalid": invalid,
        "aria-describedby": id,
        onBlur: check,
        onInvalid: check,
        onInput: (event) => {
          if (invalid || event.currentTarget.value) check(event);
        },
      }),
      ui.jsx("small", {
        id,
        role: "status",
        className: "fieldHint" + (invalid ? " error" : ""),
        children: invalid ? hint : "",
      }),
    ],
  });
}
