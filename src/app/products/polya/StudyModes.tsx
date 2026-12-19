"use client";

import { useState } from "react";
import Picker from "@/components/desk/Picker";

const modes = [
  {
    name: "Guided",
    description:
      "The default for new courses. Start with a hint and ask for another when you need it.",
    reply:
      "The legs meet at a right angle. Which side is opposite that angle? Let’s call its length c.",
  },
  {
    name: "Practice",
    description: "Try a problem before you see the solution.",
    reply: "What length do you get for the missing side? Give it a try and I’ll check your answer.",
  },
  {
    name: "Open",
    description: "Get a direct answer and the steps behind it.",
    reply: "The missing side is 5. By the Pythagorean theorem, c² = 3² + 4² = 25, so c = 5.",
  },
  {
    name: "Review",
    description: "Go over the solution, then try a related problem.",
    reply:
      "The two legs give us 3² + 4² = 25. Taking the positive square root gives 5. What if the legs were 6 and 8?",
  },
];

function Practice() {
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setFeedback(
          Number(value) === 5
            ? "That’s right. 3² + 4² = 25, so the length is 5."
            : "Try again. Your length squared should equal 3² + 4².",
        );
      }}
    >
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <input
          aria-label="Length of the missing side"
          type="number"
          step="any"
          inputMode="decimal"
          required
          placeholder="Length"
          className="h-11 w-28 rounded-xl border border-line bg-paper px-3 text-base placeholder:text-stone"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setFeedback("");
          }}
        />
        <button className="h-11 cursor-pointer rounded-full bg-ink px-4 text-[15px] font-medium text-white hover:bg-ink-soft">
          Check answer
        </button>
      </div>
      <p role="status" className="mt-3 text-[15px]">
        {feedback}
      </p>
    </form>
  );
}

export default function StudyModes() {
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(0);
  const mode = modes[active];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Picker
          label="Study mode"
          choices={modes.map((item) => item.name)}
          selected={active}
          onSelect={(index) => {
            setActive(index);
            setHint(0);
          }}
        />
        <p className="max-w-[43ch] text-[15px] leading-relaxed text-stone">{mode.description}</p>
      </div>
      <div className="mt-6 rounded-[20px] border border-line p-5 sm:p-8">
        <p className="ml-auto w-fit max-w-[94%] rounded-[18px] rounded-br-[4px] bg-wash px-5 py-3 text-[16px] leading-relaxed sm:max-w-[36ch]">
          A right triangle has legs of length 3 and 4. How do I find the missing side?
        </p>
        <div className="mt-7 max-w-[53ch] space-y-2 text-[17px] leading-relaxed" aria-live="polite">
          <p className="text-[15px] font-semibold">Polya</p>
          <p>{mode.reply}</p>
          {mode.name === "Guided" && (
            <>
              {hint >= 1 && (
                <p>
                  The Pythagorean theorem says a² + b² = c². Try putting 3 and 4 in for a and b.
                </p>
              )}
              {hint >= 2 && (
                <p>That gives you 9 + 16 = c². What positive number times itself gives you 25?</p>
              )}
              <button
                className="link min-h-10 cursor-pointer text-[15px]"
                type="button"
                onClick={() => setHint((hint + 1) % 3)}
              >
                {hint === 2 ? "Start over" : "Another hint"}
              </button>
            </>
          )}
          {mode.name === "Practice" && <Practice />}
        </div>
      </div>
    </div>
  );
}
