export function TypedModel({ id, text, value }: { id: string; text: string; value: string }) {
  const entered = Array.from(value);
  return (
    <p id={id} className="typed-model">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {Array.from(text).map((letter, index) => {
          let state = "";
          if (index < entered.length) state = entered[index] === letter ? "correct" : "incorrect";
          else if (index === entered.length) state = "cursor";
          return (
            <span key={index} className={state}>
              {letter}
            </span>
          );
        })}
      </span>
    </p>
  );
}
