import { useState, useEffect } from "react";

function StateSnapshot() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return (
    <section>
      <h2>1. State snapshot</h2>
      <p>Count: {count}</p>
      <button onClick={handleClick}>Add 3</button>
      <p>
        Click once. Count goes up by 3. Change the three calls to
        setCount(count + 1) and click again — it goes up by 1. The handler
        captures the count value from the current render.
      </p>
    </section>
  );
}

function Batching() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [clicks, setClicks] = useState(0);

  function handleClick() {
    setA(a + 1);
    setB(b + 1);
    setClicks((c) => c + 1);
  }

  return (
    <section>
      <h2>2. Batching</h2>
      <p>a: {a}, b: {b}</p>
      <p>Clicks: {clicks}</p>
      <button onClick={handleClick}>Update both</button>
      <p>
        Open React DevTools Profiler, start profiling, click once, stop
        profiling. Both a and b update together in a single commit.
      </p>
    </section>
  );
}

function Counter() {
  const [text, setText] = useState("");

  return (
    <input
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder="Type here"
    />
  );
}

function KeyReset() {
  const [key, setKey] = useState(0);

  return (
    <section>
      <h2>3. Key reset</h2>
      <Counter key={key} />
      <button onClick={() => setKey(key + 1)}>Reset counter via key</button>
      <p>
        Type into the input, then click reset. Changing the key unmounts and
        remounts the component, destroying its state.
      </p>
    </section>
  );
}

function IdentityByPosition() {
  const [show, setShow] = useState(true);

  return (
    <section>
      <h2>4. Identity by position</h2>
      <button onClick={() => setShow(!show)}>Toggle first child</button>
      <div>
        {show ? <Counter /> : null}
        <Counter />
      </div>
      <p>
        Type into the first input, then toggle it off. The text moves to the
        second input because React tracks identity by position.
      </p>
    </section>
  );
}

function StrictModeDoubleRender() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Effect ran");
  }, [count]);

  return (
    <section>
      <h2>5. Strict Mode</h2>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <p>
        Open the console and refresh. In development with StrictMode, the
        effect runs twice on mount and on every dependency change.
      </p>
    </section>
  );
}

export default function RenderingExperiments() {
  return (
    <main style={{ maxWidth: 700, margin: "0 auto", padding: 24 }}>
      <h1>Rendering model experiments</h1>
      <StateSnapshot />
      <Batching />
      <KeyReset />
      <IdentityByPosition />
      <StrictModeDoubleRender />
    </main>
  );
}