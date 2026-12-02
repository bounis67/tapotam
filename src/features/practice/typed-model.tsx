export function TypedModel({ id, text, value }: { id: string; text: string; value: string }) {
  return (
    <p id={id} className="typed-model">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{Array.from(text).map((letter, index) => {
        let state = "";
        if (index < value.length) state = value[index] === letter ? "correct" : "incorrect";
        else if (index === value.length) state = "cursor";
        return <span key={index} className={state}>{letter}</span>;
      })}</span>
    </p>
  );
}
