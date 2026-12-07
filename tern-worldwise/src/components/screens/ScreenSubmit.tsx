// components/ScreenSubmit.tsx
import React, { useEffect } from "react";
import { useSubmissionForm } from "@/features/submissions/useSubmissionForm";
import { motion } from "framer-motion";

import { UIOverlay } from "../ui/UIOverlay";
import { TextInput } from "../ui/TextInput";

import { MainButton } from "../ui/buttons/MainButton";
import { SecondaryButton } from "../ui/buttons/SecondaryButton";

import { GameState } from "@/types/main_game_types";
import { ButtonType } from "@/types/general_data_types";

type ScreenSubmitProps = {
  onBack: () => void;
  game_state: GameState;
  onCoordsChange?: (coords: { lat?: number; lng?: number }) => void;
};

export default function ScreenSubmit({ onBack, game_state, onCoordsChange }: ScreenSubmitProps) {
  const { onSubmit, busy, success, message, errors, latStr, lngStr, setLatStr, setLngStr, coordinates } = useSubmissionForm();
  useEffect(() => { if (game_state === GameState.SUBMIT) onCoordsChange?.(coordinates); }, [game_state, coordinates, onCoordsChange]);
  return (
    <UIOverlay>
      <motion.div
        id="submit_card"
        className="
          absolute
          pointer-events-none
          left-1/2
          -translate-x-1/2
          top-[6dvh]
          h-[88dvh]
          w-[60dvw]

          rounded-[var(--border-radius-main)]
          text-[var(--font-col-dark)]
          grid
          grid-cols-[1fr_1fr]
          grid-row-[100%]
          
          shadow-[5px_5px_15px_2px_#00000040]
          will-change-transform
          transform-gpu
          ease-out
          motion-reduce:transition-none

          after:content-['']
          after:absolute
          after:top-0
          after:left-1/2
          after:-translate-x-1/2
          after:h-full
          after:w-[5px]
          after:bg-[var(--col-light)]
          after:pointer-events-none
          after:z-[-1]

          portrait:top-auto
          portrait:self-center
          portrait:h-[95dvh]
          portrait:w-[95dvw]
          
        "
      >
        <div
          id="left_side"
          className="
            relative
            h-full
            w-full
            col-start-1
            bg-[var(--col-light)]
            p-6
            rounded-tl-[var(--border-radius-main)]
            rounded-bl-[var(--border-radius-main)]
            pointer-events-none

            portrait:hidden

            [mask-image:linear-gradient(#fff_0_0),url('/assets/form_mask.svg')]
            [mask-repeat:no-repeat,no-repeat]
            [mask-position:0_0,center]
            [mask-size:100%_100%,calc(30dvw-3rem)_calc(88dvh-3rem)]
            [mask-composite:exclude]

            [-webkit-mask-image:linear-gradient(#fff_0_0),url('/assets/form_mask.svg')]
            [-webkit-mask-repeat:no-repeat,no-repeat]
            [-webkit-mask-position:0_0,center]
            [-webkit-mask-size:100%_100%,calc(30dvw-3rem)_calc(88dvh-3rem)]
            [-webkit-mask-composite:xor]
          "
        ></div>

        <form
          id="right_side"
          onSubmit={onSubmit}
          className="
            relative
            h-full
            w-full
            min-h-0
            bg-[var(--col-light)]

            col-start-2
            p-6
            pl-0
            rounded-tr-[var(--border-radius-main)]
            rounded-br-[var(--border-radius-main)]
            pointer-events-auto
            grid
            grid-cols-[100%]
            grid-row-[100%]
            gap-[0.87dvh]

            portrait:col-start-1
            portrait:col-end-3
            portrait:rounded-[var(--border-radius-main)]
            portrait:p-2
            portrait:py-2
          
          "
        >
          <div
            id="background"
            className="
              relative
              min-h-0
              h-full
              w-full
              bg-[image:var(--grad-light)]
              rounded-[var(--border-radius-main)]
              flex
              flex-col
            "
          >
            <div
              id="layout"
              className="
                h-full
                w-full
                flex
                flex-col
                gap-[2.5dvh]

                overflow-y-auto
                overflow-x-visible

                custom_scrollbar

                portrait:before:content-['']
                portrait:before:relative
                portrait:before:h-[5.3dvh]
                portrait:before:w-full
              "
            >
              <div
                id="question_container"
                className="
                  h-auto
                  w-full
                  flex
                  flex-col
                  gap-[2.5dvh]
                  px-6
                  pt-2

                  portrait:p-2
                "
              >
                <span className="text-[4.13dvh]">Reiche deine Frage ein!</span>

                <span 
                  className="
                    w-full                
                    text-[2.18dvh]
                    text-[var(--font-col-dark)]
                    px-2
                    p-2
                    rounded-[var(--border-radius-second)]
                    bg-[var(--col-light)]
                    shadow-[4px_4px_10px_rgba(0,0,0,0.08)]
                  ">
                    Pflichtfelder sind mit * markiert.
                    Deine Frage wird redaktionell geprüft und ergänzt. Sie wird erst nach Freigabe veröffentlicht.
                </span>

                <TextInput
                  name="question" maxLength={300} error={errors.question}
                  headline="Frage*"
                  placeholder="Was kostet die Welt?"
                  required
                />

                <TextInput name="correct_answer" maxLength={200} error={errors.correct_answer} headline="Richtige Antwort*" placeholder="Das Richtige" required/>
                <TextInput name="wrong_answer_a" maxLength={200} error={errors.wrong_answer_a} headline="Falsche Antwort A" placeholder="Das Falsche"/>
                <TextInput name="wrong_answer_b" maxLength={200} error={errors.wrong_answer_b} headline="Falsche Antwort B" placeholder="Das Lustige"/>

                <div
                  className="
                    w-full
                    grid
                    grid-cols-[1fr_1fr]
                    grid-rows-[auto]
                    gap-[1dvw]

                    portrait:grid-cols-[auto]
                    portrait:grid-rows-[1fr_1fr]
                    portrait:gap-[2.5dvh]
                  "
                >
                  <TextInput name="lat" value={latStr} error={errors.lat} maxLength={30} headline="Breitengrad" placeholder="48°N" onChange={(e) => setLatStr(e.currentTarget.value)}/>
                  <TextInput name="lng" value={lngStr} error={errors.lng} maxLength={30} headline="Längengrad" placeholder="7,8°E" onChange={(e) => setLngStr(e.currentTarget.value)}/>
                </div>
              </div>

              <div 
                id="seperator" 
                className="
                  w-full
                  h-[0.87dvh]
                  min-h-2
                  bg-[var(--col-light)]
                "></div>

              <div
                id="email_container"
                className="
                  min-h-[19dvh] shrink-0
                  w-full
                  flex
                  flex-col
                  gap-[1dvh]
                  px-6
                  justify-between

                  portrait:px-2
                  portrait:gap-2
                "
              >
                <p className="text-sm">Koordinaten: Dezimalgrad, z. B. 48,5°N und 7,8°E. S/W werden negativ. <a href="/terms" target="_blank" rel="noreferrer" className="underline">Hinweise zu deinen Angaben</a></p>
                {message && <p role={success ? "status" : "alert"} aria-live="polite">{message}</p>}
                <div
                  className="
                    flex
                    flex-row
                    w-full
                    gap-[1.1dvw]
                    justify-between
                    relative

                    portrait:flex-col-reverse
                    portrait:gap-2
                    portrait:before:content-['']
                    portrait:before:relative
                    portrait:before:h-[1.3dvh]
                    portrait:before:w-full
                  "
                >
                  <SecondaryButton
                    onClick={onBack}
                    text="Zurück"
                    type={ButtonType.BUTTON}
                  />

                  <MainButton text={success ? "Eingegangen" : busy ? "Wird eingereicht …" : "Einreichen"} disabled={busy || success} type={ButtonType.SUBMIT} />
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </UIOverlay>
  );
}
