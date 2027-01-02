"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import {
  type ComponentProps,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

function mark(input: HTMLInputElement) {
  input.toggleAttribute(
    "data-empty",
    !(input.value || input.validity.badInput),
  );
}

function InputControl({
  ref,
  picker,
  ...props
}: Omit<InputPrimitive.Props, "ref"> &
  Pick<ComponentProps<"input">, "ref"> & { picker: boolean }) {
  const node = useRef<HTMLInputElement>(null);
  const [startsEmpty] = useState(
    () =>
      props.type === "file" ||
      String(props.value ?? props.defaultValue ?? "") === "",
  );

  const attach = useCallback(
    (input: HTMLInputElement | null) => {
      node.current = input;
      if (typeof ref === "function") return ref(input);
      if (ref) ref.current = input;
    },
    [ref],
  );

  useLayoutEffect(() => {
    if (!node.current) return;
    if (picker) mark(node.current);
    else node.current.removeAttribute("data-empty");
  });

  useEffect(() => {
    const input = node.current;
    if (!input || !picker) return;
    let timer: ReturnType<typeof setTimeout>;
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(mark, 0, input);
    };
    const reset = (event: Event) => {
      if (event.target === input.form) later();
    };
    const events = ["input", "change", "keyup", "blur"];
    const root = input.getRootNode();
    for (const name of events) input.addEventListener(name, later);
    root.addEventListener("reset", reset, true);
    return () => {
      clearTimeout(timer);
      for (const name of events) input.removeEventListener(name, later);
      root.removeEventListener("reset", reset, true);
    };
  }, [picker]);

  return (
    <InputPrimitive
      ref={attach}
      data-empty={picker && startsEmpty ? "" : undefined}
      {...props}
    />
  );
}

export { InputControl };
