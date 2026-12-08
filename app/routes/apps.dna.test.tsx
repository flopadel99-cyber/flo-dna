import { useMemo, useState } from "react";
import { useOutletContext } from "react-router";

import { interpretDnaScore } from "../engine/player-dna";
import { QUESTIONNAIRE_V1_0 } from "../engine/questionnaire";
import type { RetailRacketMatch } from "../engine/retail-matcher";
import { RESPONSE_OPTIONS } from "../engine/response-scale";
import type {
  QuestionId,
  ResponseValue,
} from "../engine/types";
import type { FloDnaProxyContext } from "./apps.dna";

export default function FloDnaTest() {
  const shopifyContext = useOutletContext<FloDnaProxyContext>();

  const [submissionState, setSubmissionState] = useState<
    "idle" | "submitting" | "success"
  >("idle");
  const [submissionError, setSubmissionError] =
    useState<string | null>(null);

  const [
    startingConfiguratorId,
    setStartingConfiguratorId,
  ] = useState<string | null>(null);

  const [
    configuratorError,
    setConfiguratorError,
  ] = useState<string | null>(null);

  const [submissionResult, setSubmissionResult] =
    useState<{
      dnaTestId: string;
      engineRunId: string;
      playerDNA: {
        reboundScore: number;
        reboundConfidence: number;
        faceStiffnessScore: number;
        faceStiffnessConfidence: number;
        foamFirmnessScore: number;
        foamFirmnessConfidence: number;
        forgivenessScore: number;
        forgivenessConfidence: number;
        manoeuvrabilityScore: number;
        manoeuvrabilityConfidence: number;
        stabilityScore: number;
        stabilityConfidence: number;
        powerAssistanceScore: number;
        powerAssistanceConfidence: number;
        controlScore: number;
        controlConfidence: number;
        comfortScore: number;
        comfortConfidence: number;
        spinScore: number;
        spinConfidence: number;
      };
      recommendations: Array<{
        id: string;
        recommendationType: string;
        surface: string | null;
        foam: string | null;
        internalTechnology: string | null;
        texture: string | null;
        holes: number | null;
        weight: string | null;
        equipmentMatchScore: number;
        finalScore: number;
        scoreBreakdown: {
          buildId?: string;
        } | null;
      }>;
      retailMatch: RetailRacketMatch | null;
    } | null>(null);

  const [stage, setStage] = useState<"setup" | "questions">("setup");
  const [currentIndex, setCurrentIndex] = useState(0);

  const [playerSetup, setPlayerSetup] = useState({
    firstName: "",
    lastName: "",
    email: "",
    country: "",
    preferredShapes: [] as Array<"ROUND" | "TEARDROP" | "DIAMOND">,
    shop: shopifyContext.shop,
    shopifyCustomerId: shopifyContext.loggedInCustomerId,
  });

  const [responses, setResponses] = useState<
    Partial<Record<QuestionId, ResponseValue>>
  >({});

  const currentQuestion =
    QUESTIONNAIRE_V1_0[currentIndex];

  const selectedValue =
    responses[currentQuestion.id];

  const progress =
    ((currentIndex + 1) /
      QUESTIONNAIRE_V1_0.length) *
    100;

  const answeredCount = useMemo(
    () => Object.keys(responses).length,
    [responses],
  );

  const setupReady =
    playerSetup.firstName.trim().length > 0 &&
    playerSetup.lastName.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(playerSetup.email.trim()) &&
    playerSetup.country.trim().length > 0;

  const isSubmitting =
    submissionState === "submitting";

  const submissionSucceeded =
    submissionState === "success";

  function selectResponse(value: ResponseValue) {
    setResponses((previous) => ({
      ...previous,
      [currentQuestion.id]: value,
    }));
  }

  async function submitDnaTest() {
    if (
      isSubmitting ||
      submissionSucceeded ||
      answeredCount !== QUESTIONNAIRE_V1_0.length
    ) {
      return;
    }

    setSubmissionState("submitting");
    setSubmissionError(null);

    if (!shopifyContext.shop) {
      setSubmissionState("idle");
      setSubmissionError(
        "Shopify storefront context is unavailable. Please refresh and try again.",
      );
      return;
    }

    try {
      const payload = JSON.stringify({
        firstName: playerSetup.firstName,
        lastName: playerSetup.lastName,
        email: playerSetup.email,
        country: playerSetup.country,
        preferredShapes: playerSetup.preferredShapes,
        responses,
      });

      const body = new URLSearchParams({
        payload,
      });

      const submissionUrl = new URL(
        "/apps/dna/submit/",
        window.location.origin,
      );

      const proxyParams =
        new URLSearchParams(
          window.location.search,
        );

      proxyParams.forEach(
        (value, key) => {
          submissionUrl.searchParams.set(
            key,
            value,
          );
        },
      );

      const response = await fetch(
        submissionUrl.toString(),
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },
          credentials: "same-origin",
          body,
        },
      );

      const rawResponse = await response.text();

      const result = JSON.parse(rawResponse) as {
        ok?: boolean;
        error?: string;
        dnaTestId?: string;
        engineRunId?: string;
        playerDNA?: {
          reboundScore: number;
          reboundConfidence: number;
          faceStiffnessScore: number;
          faceStiffnessConfidence: number;
          foamFirmnessScore: number;
          foamFirmnessConfidence: number;
          forgivenessScore: number;
          forgivenessConfidence: number;
          manoeuvrabilityScore: number;
          manoeuvrabilityConfidence: number;
          stabilityScore: number;
          stabilityConfidence: number;
          powerAssistanceScore: number;
          powerAssistanceConfidence: number;
          controlScore: number;
          controlConfidence: number;
          comfortScore: number;
          comfortConfidence: number;
          spinScore: number;
          spinConfidence: number;
        };
        recommendations?: Array<{
          id: string;
        recommendationType: string;
          surface: string | null;
          foam: string | null;
          internalTechnology: string | null;
          texture: string | null;
          holes: number | null;
          weight: string | null;
          equipmentMatchScore: number;
          finalScore: number;
          scoreBreakdown: {
            buildId?: string;
          } | null;
        }>;
        retailMatch?: RetailRacketMatch | null;
      };

      if (
        !response.ok ||
        result.ok !== true ||
        !result.dnaTestId ||
        !result.engineRunId ||
        !result.playerDNA ||
        !result.recommendations
      ) {
        throw new Error(
          result.error ||
            "We could not complete your FLO DNA analysis.",
        );
      }

      setSubmissionResult({
        dnaTestId: result.dnaTestId,
        engineRunId: result.engineRunId,
        playerDNA: result.playerDNA,
        recommendations: result.recommendations,
        retailMatch: result.retailMatch ?? null,
      });

      setSubmissionState("success");
    } catch (error) {
      setSubmissionState("idle");

      setSubmissionError(
        error instanceof Error
          ? error.message
          : "We could not complete your FLO DNA analysis.",
      );
    }
  }

  async function startConfigurator(
    recommendationId: string,
  ) {
    if (!submissionResult || startingConfiguratorId) {
      return;
    }

    setStartingConfiguratorId(recommendationId);
    setConfiguratorError(null);

    try {
      const createUrl = new URL(
        "/apps/dna/configurator/create/",
        window.location.origin,
      );

      const proxyParams = new URLSearchParams(
        window.location.search,
      );

      proxyParams.forEach((value, key) => {
        createUrl.searchParams.set(key, value);
      });

      const body = new URLSearchParams({
        dnaTestId: submissionResult.dnaTestId,
        recommendationId,
      });

      const response = await fetch(
        createUrl.toString(),
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },
          credentials: "same-origin",
          body,
        },
      );

      const result = JSON.parse(
        await response.text(),
      ) as {
        ok?: boolean;
        error?: string;
        build?: {
          id: string;
          buildCode: string;
        };
      };

      if (
        !response.ok ||
        result.ok !== true ||
        !result.build?.id
      ) {
        throw new Error(
          result.error ||
            "We could not start your FLO build.",
        );
      }

      const configuratorUrl = new URL(
        `/apps/dna/configurator/${result.build.id}`,
        window.location.origin,
      );

      proxyParams.forEach((value, key) => {
        configuratorUrl.searchParams.set(
          key,
          value,
        );
      });

      window.location.assign(
        configuratorUrl.toString(),
      );
    } catch (error) {
      setStartingConfiguratorId(null);

      setConfiguratorError(
        error instanceof Error
          ? error.message
          : "We could not start your FLO build.",
      );
    }
  }

  function goBack() {
    if (currentIndex === 0) {
      setStage("setup");
      return;
    }

    setCurrentIndex((index) => index - 1);
  }

  function goForward() {
    if (selectedValue === undefined) return;

    if (
      currentIndex <
      QUESTIONNAIRE_V1_0.length - 1
    ) {
      setCurrentIndex((index) => index + 1);
    }
  }

  const isLastQuestion =
    currentIndex ===
    QUESTIONNAIRE_V1_0.length - 1;

  if (submissionResult) {
    const bestMatch =
      submissionResult.recommendations.find(
        (recommendation) =>
          recommendation.recommendationType === "BEST_MATCH",
      );

    const controlMatch =
      submissionResult.recommendations.find(
        (recommendation) =>
          recommendation.recommendationType === "MORE_CONTROL",
      );

    const attackMatch =
      submissionResult.recommendations.find(
        (recommendation) =>
          recommendation.recommendationType === "MORE_ATTACK",
      );

    const recommendationCards = [
      {
        eyebrow: "Primary Recommendation",
        title: "Best Match",
        recommendation: bestMatch,
      },
      {
        eyebrow: "Directional Alternative",
        title: "More Control",
        recommendation: controlMatch,
      },
      {
        eyebrow: "Directional Alternative",
        title: "More Attack",
        recommendation: attackMatch,
      },
    ];

    const getRecommendationChanges = (
      recommendation:
        | (typeof submissionResult.recommendations)[number]
        | undefined,
    ) => {
      if (!bestMatch || !recommendation) {
        return [];
      }

      const comparisons = [
        {
          label: "Face",
          from: bestMatch.surface,
          to: recommendation.surface,
        },
        {
          label: "Foam",
          from: bestMatch.foam,
          to: recommendation.foam,
        },
        {
          label: "Internal",
          from: bestMatch.internalTechnology,
          to: recommendation.internalTechnology,
        },
        {
          label: "Texture",
          from: bestMatch.texture,
          to: recommendation.texture,
        },
        {
          label: "Holes",
          from:
            bestMatch.holes?.toString() ?? null,
          to:
            recommendation.holes?.toString() ?? null,
        },
        {
          label: "Weight",
          from: bestMatch.weight,
          to: recommendation.weight,
        },
      ];

      return comparisons.filter(
        ({ from, to }) =>
          (from ?? "—") !== (to ?? "—"),
      );
    };

    const playerDnaDimensions = [
      {
        label: "Rebound",
        score: submissionResult.playerDNA.reboundScore,
        confidence:
          submissionResult.playerDNA.reboundConfidence,
      },
      {
        label: "Face Stiffness",
        score:
          submissionResult.playerDNA.faceStiffnessScore,
        confidence:
          submissionResult.playerDNA
            .faceStiffnessConfidence,
      },
      {
        label: "Foam Firmness",
        score:
          submissionResult.playerDNA.foamFirmnessScore,
        confidence:
          submissionResult.playerDNA
            .foamFirmnessConfidence,
      },
      {
        label: "Forgiveness",
        score:
          submissionResult.playerDNA.forgivenessScore,
        confidence:
          submissionResult.playerDNA
            .forgivenessConfidence,
      },
      {
        label: "Manoeuvrability",
        score:
          submissionResult.playerDNA
            .manoeuvrabilityScore,
        confidence:
          submissionResult.playerDNA
            .manoeuvrabilityConfidence,
      },
      {
        label: "Stability",
        score:
          submissionResult.playerDNA.stabilityScore,
        confidence:
          submissionResult.playerDNA
            .stabilityConfidence,
      },
      {
        label: "Power Assistance",
        score:
          submissionResult.playerDNA
            .powerAssistanceScore,
        confidence:
          submissionResult.playerDNA
            .powerAssistanceConfidence,
      },
      {
        label: "Control",
        score:
          submissionResult.playerDNA.controlScore,
        confidence:
          submissionResult.playerDNA.controlConfidence,
      },
      {
        label: "Comfort",
        score:
          submissionResult.playerDNA.comfortScore,
        confidence:
          submissionResult.playerDNA
            .comfortConfidence,
      },
      {
        label: "Spin",
        score:
          submissionResult.playerDNA.spinScore,
        confidence:
          submissionResult.playerDNA.spinConfidence,
      },
    ];

    const interpretedDimensions =
      playerDnaDimensions.map((dimension) => ({
        ...dimension,
        interpretation: interpretDnaScore(
          dimension.score,
        ),
      }));

    const strongestSignals =
      interpretedDimensions
        .filter(
          (dimension) =>
            Math.abs(dimension.score) >= 10,
        )
        .sort((a, b) => {
          const scoreDifference =
            Math.abs(b.score) - Math.abs(a.score);

          if (scoreDifference !== 0) {
            return scoreDifference;
          }

          return b.confidence - a.confidence;
        })
        .slice(0, 3);

    const hasClearSignals =
      strongestSignals.length > 0;

    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: `
          .flo-dna-results {
            --dna-bg: #050505;
            --dna-panel: #0b0b0b;
            --dna-panel-soft: #101010;
            --dna-text: #f3f0e9;
            --dna-cream: #f1eee7;
            --dna-ink: #080808;
            --dna-muted: #858585;
            --dna-muted-soft: #5d5d5d;
            --dna-border: #262626;
            --dna-border-soft: #181818;
            --dna-orange: #ff8c00;

            min-height: 100vh;

            background: var(--dna-bg);
            color: var(--dna-text);

            font-family:
              "Helvetica Neue",
              Helvetica,
              Arial,
              sans-serif;
          }

          .flo-dna-results *,
          .flo-dna-results *::before,
          .flo-dna-results *::after {
            box-sizing: border-box;
          }

          .flo-dna-results ::selection {
            background: var(--dna-orange);
            color: var(--dna-ink);
          }

          .flo-dna-results__shell {
            width:
              min(
                1240px,
                calc(100% - 64px)
              );

            margin-inline: auto;

            padding:
              clamp(36px, 5vw, 64px)
              0
              clamp(90px, 11vw, 150px);
          }

          /* ========================================
             TOP
          ======================================== */

          .flo-dna-results__top {
            display: flex;

            justify-content: space-between;
            align-items: center;

            gap: 24px;
          }

          .flo-dna-results__eyebrow,
          .flo-dna-results__status,
          .flo-dna-results__card-eyebrow,
          .flo-dna-results__spec-label {
            margin: 0;

            font-size: 9px;
            font-weight: 800;
            line-height: 1.2;

            letter-spacing: 0.16em;
            text-transform: uppercase;
          }

          .flo-dna-results__eyebrow,
          .flo-dna-results__card-eyebrow {
            color: var(--dna-orange);
          }

          .flo-dna-results__status,
          .flo-dna-results__spec-label {
            color: var(--dna-muted);
          }

          .flo-dna-results__rule {
            width: 100%;
            height: 1px;

            margin-top: 20px;

            background: var(--dna-border);
          }

          /* ========================================
             HERO
          ======================================== */

          .flo-dna-results__hero {
            display: flex;
            flex-direction: column;
            justify-content: center;

            min-height:
              clamp(520px, 66vh, 740px);

            padding:
              clamp(64px, 8vw, 110px)
              0
              clamp(86px, 10vw, 140px);
          }

          .flo-dna-results__title {
            max-width: 1100px;

            margin: 0;

            color: var(--dna-text);

            font-size:
              clamp(64px, 10vw, 138px);

            font-weight: 760;
            line-height: 0.84;
            letter-spacing: -0.075em;
          }

          .flo-dna-results__intro {
            max-width: 590px;

            margin:
              clamp(34px, 5vw, 54px)
              0
              0
              min(14vw, 170px);

            color: #999;

            font-size:
              clamp(14px, 1.4vw, 16px);

            line-height: 1.75;
          }

          /* ========================================
             SHARED SECTION NUMBERS
          ======================================== */

          .flo-dna-results__reading,
          .flo-dna-results__dna,
          .flo-dna-results__primary,
          .flo-dna-results__alternatives,
          .flo-dna-results__retail,
          .flo-dna-results__footer {
            position: relative;
          }

          .flo-dna-results__reading::before,
          .flo-dna-results__dna::before,
          .flo-dna-results__primary::before,
          .flo-dna-results__alternatives::before,
          .flo-dna-results__retail::before,
          .flo-dna-results__footer::before {
            position: absolute;

            top: 0;
            left: 0;

            color: var(--dna-muted-soft);

            font-size: 9px;
            font-weight: 800;
            line-height: 1;

            letter-spacing: 0.16em;
            text-transform: uppercase;
          }

          .flo-dna-results__reading::before {
            content: "01 / Behavioural Reading";
          }

          .flo-dna-results__dna::before {
            content: "02 / Player DNA";
          }

          .flo-dna-results__primary::before {
            content: "03 / Best Custom Match";
          }

          .flo-dna-results__alternatives::before {
            content: "04 / Directional Variants";
          }

          .flo-dna-results__retail::before {
            content: "05 / Closest FLO Racket";
          }

          .flo-dna-results__footer::before {
            content: "06 / Choose Your Next Step";
          }

          /* ========================================
             01 — BEHAVIOURAL READING
          ======================================== */

          .flo-dna-results__reading {
            padding:
              clamp(58px, 7vw, 82px)
              0
              clamp(84px, 10vw, 126px);

            border-top:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__reading-head {
            display: grid;

            grid-template-columns:
              minmax(0, 1.35fr)
              minmax(280px, 0.65fr);

            gap:
              clamp(42px, 7vw, 100px);

            align-items: end;
          }

          .flo-dna-results__reading-title {
            max-width: 760px;

            margin:
              16px
              0
              0;

            color: var(--dna-text);

            font-size:
              clamp(46px, 6.5vw, 82px);

            font-weight: 750;
            line-height: 0.9;
            letter-spacing: -0.06em;
          }

          .flo-dna-results__reading-copy {
            max-width: 430px;

            margin: 0;

            color: var(--dna-muted);

            font-size: 13px;
            line-height: 1.75;
          }

          .flo-dna-results__signals {
            display: grid;

            grid-template-columns:
              repeat(3, minmax(0, 1fr));

            margin-top:
              clamp(56px, 7vw, 84px);

            border-top:
              1px solid
              var(--dna-border);

            border-bottom:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__signal {
            position: relative;

            min-height: 238px;

            padding:
              30px
              clamp(24px, 3vw, 36px)
              32px
              0;
          }

          .flo-dna-results__signal
            + .flo-dna-results__signal {
            padding-left:
              clamp(24px, 3vw, 36px);

            border-left:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__signal:first-child {
            border-bottom:
              2px solid
              var(--dna-orange);
          }

          .flo-dna-results__signal-rank {
            margin: 0;

            color: var(--dna-orange);

            font-size: 9px;
            font-weight: 800;

            letter-spacing: 0.16em;
            text-transform: uppercase;
          }

          .flo-dna-results__signal-name {
            max-width: 290px;

            margin:
              58px
              0
              0;

            color: var(--dna-text);

            font-size:
              clamp(28px, 3.4vw, 46px);

            font-weight: 740;
            line-height: 0.95;
            letter-spacing: -0.05em;
          }

          .flo-dna-results__signal-reading {
            margin:
              22px
              0
              0;

            color: var(--dna-muted);

            font-size: 9px;
            font-weight: 750;
            line-height: 1.5;

            letter-spacing: 0.1em;
            text-transform: uppercase;
          }

          .flo-dna-results__signal-reading strong {
            color: var(--dna-text);
            font-weight: 800;
          }

          .flo-dna-results__unresolved {
            margin-top:
              clamp(50px, 7vw, 78px);

            padding:
              clamp(36px, 5vw, 56px)
              0;

            border-top:
              1px solid
              var(--dna-border);

            border-bottom:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__unresolved-title {
            max-width: 720px;

            margin: 0;

            color: var(--dna-text);

            font-size:
              clamp(32px, 5vw, 62px);

            font-weight: 750;
            line-height: 0.95;
            letter-spacing: -0.055em;
          }

          .flo-dna-results__unresolved-copy {
            max-width: 620px;

            margin:
              24px
              0
              0;

            color: var(--dna-muted);

            font-size: 14px;
            line-height: 1.75;
          }

          /* ========================================
             02 — PLAYER DNA
          ======================================== */

          .flo-dna-results__dna {
            padding:
              clamp(58px, 7vw, 84px)
              0
              clamp(108px, 13vw, 160px);

            border-top:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__dna-head {
            display: grid;

            grid-template-columns:
              minmax(0, 1.35fr)
              minmax(280px, 0.65fr);

            gap:
              clamp(42px, 7vw, 100px);

            align-items: end;
          }

          .flo-dna-results__dna-title {
            max-width: 760px;

            margin:
              16px
              0
              0;

            color: var(--dna-text);

            font-size:
              clamp(46px, 6.5vw, 82px);

            font-weight: 750;
            line-height: 0.9;
            letter-spacing: -0.06em;
          }

          .flo-dna-results__dna-copy {
            max-width: 430px;

            margin: 0;

            color: var(--dna-muted);

            font-size: 13px;
            line-height: 1.75;
          }

          .flo-dna-results__dna-grid {
            display: grid;

            margin-top:
              clamp(54px, 7vw, 84px);

            border-top:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__dna-row {
            display: grid;

            grid-template-columns:
              minmax(150px, 220px)
              minmax(260px, 1fr)
              72px
              112px;

            gap:
              clamp(18px, 2.5vw, 30px);

            align-items: center;

            min-height: 78px;

            border-bottom:
              1px solid
              var(--dna-border-soft);
          }

          .flo-dna-results__dna-name {
            margin: 0;

            color: var(--dna-text);

            font-size: 13px;
            font-weight: 700;
          }

          .flo-dna-results__dna-track {
            position: relative;

            width: 100%;
            height: 8px;

            overflow: hidden;

            background: #151515;
          }

          .flo-dna-results__dna-centre {
            position: absolute;

            top: -2px;
            bottom: -2px;
            left: 50%;

            z-index: 2;

            width: 1px;

            background: #555;
          }

          .flo-dna-results__dna-fill {
            position: absolute;

            top: 0;
            bottom: 0;

            background: var(--dna-orange);
          }

          .flo-dna-results__dna-score {
            margin: 0;

            color: var(--dna-text);

            font-size: 20px;
            font-weight: 740;

            letter-spacing: -0.03em;
            text-align: right;
          }

          .flo-dna-results__dna-confidence {
            margin: 0;

            color: var(--dna-muted);

            font-size: 9px;
            font-weight: 750;

            line-height: 1.35;
            letter-spacing: 0.09em;

            text-align: right;
            text-transform: uppercase;
          }

          .flo-dna-results__dna-scale {
            display: grid;

            grid-template-columns:
              minmax(150px, 220px)
              minmax(260px, 1fr)
              72px
              112px;

            gap:
              clamp(18px, 2.5vw, 30px);

            margin-top: 12px;
          }

          .flo-dna-results__dna-scale-track {
            display: flex;
            justify-content: space-between;

            color: var(--dna-muted-soft);

            font-size: 8px;
            font-weight: 750;

            letter-spacing: 0.1em;
          }

          /* ========================================
             03 — BEST CUSTOM MATCH
          ======================================== */

          .flo-dna-results__primary {
            margin-top: 0;

            padding:
              clamp(90px, 9vw, 116px)
              clamp(30px, 5vw, 64px)
              clamp(44px, 6vw, 70px);

            overflow: hidden;

            background: var(--dna-cream);
            color: var(--dna-ink);

            border-top:
              6px solid
              var(--dna-orange);
          }

          .flo-dna-results__primary::before {
            top:
              clamp(36px, 4vw, 48px);

            left:
              clamp(30px, 5vw, 64px);

            color: #74716b;
          }

          .flo-dna-results__primary-head {
            display: grid;

            grid-template-columns:
              minmax(0, 1fr)
              auto;

            gap:
              clamp(32px, 5vw, 72px);

            align-items: end;

            padding-bottom:
              clamp(38px, 5vw, 60px);

            border-bottom:
              1px solid
              rgba(0, 0, 0, 0.16);
          }

          .flo-dna-results__primary
            .flo-dna-results__card-eyebrow {
            color: #8c5b00;
          }

          .flo-dna-results__primary-title {
            max-width: 780px;

            margin:
              14px
              0
              0;

            color: var(--dna-ink);

            font-size:
              clamp(58px, 8vw, 106px);

            font-weight: 760;
            line-height: 0.84;
            letter-spacing: -0.07em;
          }

          .flo-dna-results__card-build {
            margin:
              22px
              0
              0;

            color: var(--dna-muted);

            font-size: 9px;
            font-weight: 750;

            line-height: 1.4;
            letter-spacing: 0.11em;

            text-transform: uppercase;
          }

          .flo-dna-results__primary
            .flo-dna-results__card-build {
            color: #706d66;
          }

          .flo-dna-results__score {
            min-width: 160px;

            margin: 0;

            color: var(--dna-orange);

            font-size:
              clamp(58px, 7vw, 94px);

            font-weight: 760;
            line-height: 0.8;

            letter-spacing: -0.065em;
            text-align: right;
          }

          .flo-dna-results__score span {
            display: block;

            margin-top: 14px;

            color: #706d66;

            font-size: 8px;
            font-weight: 800;

            letter-spacing: 0.16em;
            text-transform: uppercase;
          }

          .flo-dna-results__specs {
            display: grid;

            grid-template-columns:
              repeat(3, minmax(0, 1fr));
          }

          .flo-dna-results__spec {
            min-height: 130px;

            padding:
              30px
              28px
              28px
              0;

            border-bottom:
              1px solid
              rgba(0, 0, 0, 0.14);
          }

          .flo-dna-results__spec:nth-child(3n + 2),
          .flo-dna-results__spec:nth-child(3n + 3) {
            padding-left: 28px;

            border-left:
              1px solid
              rgba(0, 0, 0, 0.14);
          }

          .flo-dna-results__primary
            .flo-dna-results__spec-label {
            color: #77736c;
          }

          .flo-dna-results__spec-value {
            margin:
              18px
              0
              0;

            color: var(--dna-ink);

            font-size:
              clamp(18px, 2vw, 23px);

            font-weight: 720;
            line-height: 1.2;

            letter-spacing: -0.025em;
          }

          /* ========================================
             04 — DIRECTIONAL VARIANTS
          ======================================== */

          .flo-dna-results__alternatives {
            display: grid;

            grid-template-columns:
              repeat(2, minmax(0, 1fr));

            gap: 1px;

            margin-top:
              clamp(28px, 4vw, 42px);

            padding-top:
              clamp(62px, 8vw, 88px);

            background: var(--dna-border);
          }

          .flo-dna-results__alternatives::before {
            right: 0;

            padding-bottom: 24px;

            background: var(--dna-bg);
          }

          .flo-dna-results__card {
            min-width: 0;

            padding:
              clamp(32px, 4vw, 48px);

            background: var(--dna-panel);
          }

          .flo-dna-results__card-title {
            margin:
              14px
              0
              0;

            color: var(--dna-text);

            font-size:
              clamp(38px, 5vw, 64px);

            font-weight: 750;
            line-height: 0.92;
            letter-spacing: -0.055em;
          }

          .flo-dna-results__delta-summary {
            max-width: 350px;

            margin:
              clamp(46px, 6vw, 72px)
              0
              0;

            color: var(--dna-text);

            font-size:
              clamp(20px, 2.3vw, 28px);

            font-weight: 690;
            line-height: 1.15;

            letter-spacing: -0.035em;
          }

          .flo-dna-results__delta-list {
            display: grid;

            margin-top: 28px;

            border-top:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__delta {
            display: grid;

            grid-template-columns:
              90px
              minmax(0, 1fr);

            gap: 18px;

            align-items: center;

            min-height: 76px;

            border-bottom:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__delta-label {
            margin: 0;

            color: var(--dna-muted);

            font-size: 8px;
            font-weight: 800;

            letter-spacing: 0.14em;
            text-transform: uppercase;
          }

          .flo-dna-results__delta-change {
            display: flex;

            flex-wrap: wrap;

            gap: 9px;

            align-items: center;

            margin: 0;

            color: var(--dna-muted);

            font-size: 13px;
            line-height: 1.45;
          }

          .flo-dna-results__delta-change strong {
            color: var(--dna-text);
            font-weight: 720;
          }

          .flo-dna-results__delta-arrow {
            color: var(--dna-orange);
            font-weight: 800;
          }

          .flo-dna-results__delta-none {
            max-width: 420px;

            margin:
              clamp(46px, 6vw, 72px)
              0
              0;

            color: var(--dna-muted);

            font-size: 13px;
            line-height: 1.75;
          }

          .flo-dna-results__card-specs {
            display: grid;

            gap: 12px;

            margin-top: 28px;
          }

          .flo-dna-results__card-spec {
            display: grid;

            grid-template-columns:
              110px
              minmax(0, 1fr);

            gap: 18px;

            padding-top: 14px;

            border-top:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__card-spec p {
            margin: 0;

            color: var(--dna-text);

            font-size: 13px;
            font-weight: 650;
          }

          /* ========================================
             05 — CLOSEST FLO RACKET
          ======================================== */

          .flo-dna-results__retail {
            margin-top:
              clamp(96px, 12vw, 156px);

            padding:
              clamp(82px, 8vw, 104px)
              0
              clamp(48px, 6vw, 72px);

            border-top:
              1px solid
              var(--dna-border);

            background: transparent;
          }

          .flo-dna-results__retail-head {
            display: grid;

            grid-template-columns:
              minmax(0, 1fr)
              auto;

            gap:
              clamp(40px, 7vw, 100px);

            align-items: end;

            padding-bottom:
              clamp(42px, 6vw, 64px);

            border-bottom:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__retail-title {
            max-width: 790px;

            margin:
              14px
              0
              0;

            color: var(--dna-text);

            font-size:
              clamp(52px, 7vw, 90px);

            font-weight: 750;
            line-height: 0.88;
            letter-spacing: -0.065em;
          }

          .flo-dna-results__retail-copy {
            max-width: 560px;

            margin:
              26px
              0
              0;

            color: var(--dna-muted);

            font-size: 14px;
            line-height: 1.75;
          }

          .flo-dna-results__retail-score {
            min-width: 170px;

            margin: 0;

            color: var(--dna-orange);

            font-size:
              clamp(54px, 7vw, 90px);

            font-weight: 760;
            line-height: 0.82;

            letter-spacing: -0.065em;
            text-align: right;
          }

          .flo-dna-results__retail-score span {
            display: block;

            margin-top: 14px;

            color: var(--dna-muted);

            font-size: 8px;
            font-weight: 800;

            letter-spacing: 0.14em;
            text-transform: uppercase;
          }

          .flo-dna-results__retail-score small {
            display: block;

            margin-top: 9px;

            color: var(--dna-muted-soft);

            font-size: 8px;
            font-weight: 750;
            line-height: 1.3;

            letter-spacing: 0.11em;
            text-transform: uppercase;
          }

          .flo-dna-results__retail-meta {
            display: grid;

            grid-template-columns:
              repeat(4, minmax(0, 1fr));

            border-bottom:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__retail-meta-item {
            min-height: 118px;

            padding:
              26px
              24px
              24px
              0;
          }

          .flo-dna-results__retail-meta-item
            + .flo-dna-results__retail-meta-item {
            padding-left: 24px;

            border-left:
              1px solid
              var(--dna-border-soft);
          }

          .flo-dna-results__retail-meta-value {
            margin:
              14px
              0
              0;

            color: var(--dna-text);

            font-size: 16px;
            font-weight: 700;
            line-height: 1.35;
          }

          .flo-dna-results__retail-comparisons {
            display: grid;

            grid-template-columns:
              repeat(3, minmax(0, 1fr));

            gap: 1px;

            margin-top:
              clamp(34px, 5vw, 48px);

            background: var(--dna-border);
          }

          .flo-dna-results__retail-comparison {
            min-height: 108px;

            padding:
              22px
              24px;

            background: var(--dna-panel);
          }

          .flo-dna-results__retail-comparison-label {
            margin: 0;

            color: var(--dna-muted);

            font-size: 8px;
            font-weight: 800;

            letter-spacing: 0.14em;
            text-transform: uppercase;
          }

          .flo-dna-results__retail-comparison-value {
            display: flex;

            flex-wrap: wrap;

            gap: 9px;

            align-items: center;

            margin:
              18px
              0
              0;

            color: var(--dna-text);

            font-size: 15px;
            font-weight: 700;
            line-height: 1.35;
          }

          .flo-dna-results__retail-comparison-value span {
            padding:
              3px
              6px;

            border:
              1px solid
              var(--dna-orange);

            color: var(--dna-orange);

            font-size: 7px;
            font-weight: 800;

            letter-spacing: 0.11em;
            text-transform: uppercase;
          }

          .flo-dna-results__retail-note {
            max-width: 720px;

            margin:
              28px
              0
              0;

            color: var(--dna-muted-soft);

            font-size: 10px;
            line-height: 1.7;
          }

          /* ========================================
             06 — NEXT STEP
          ======================================== */

          .flo-dna-results__footer {
            display: grid;

            grid-template-columns:
              minmax(0, 1fr)
              auto;

            gap:
              clamp(40px, 7vw, 100px);

            align-items: end;

            margin-top:
              clamp(80px, 10vw, 130px);

            padding:
              clamp(76px, 8vw, 100px)
              0
              0;

            border-top:
              1px solid
              var(--dna-border);
          }

          .flo-dna-results__footer-copy {
            max-width: 760px;

            margin: 0;

            color: var(--dna-text);

            font-size:
              clamp(22px, 3vw, 36px);

            font-weight: 620;
            line-height: 1.22;

            letter-spacing: -0.035em;
          }

          .flo-dna-results__next-actions {
            display: flex;

            flex-wrap: wrap;

            gap: 10px;

            margin-top:
              clamp(34px, 5vw, 48px);
          }

          .flo-dna-results__next-action {
            display: inline-flex;

            align-items: center;
            justify-content: center;

            min-height: 56px;

            padding:
              0
              24px;

            border:
              1px solid
              var(--dna-border);

            background: transparent;

            color: var(--dna-text);

            text-decoration: none;

            font-size: 9px;
            font-weight: 800;

            letter-spacing: 0.13em;
            text-transform: uppercase;

            transition:
              border-color 160ms ease,
              background 160ms ease,
              color 160ms ease,
              transform 160ms ease;
          }

          .flo-dna-results__next-action:hover {
            border-color: #555;
            transform: translateY(-1px);
          }

          .flo-dna-results__next-action--primary {
            border-color: var(--dna-orange);

            background: var(--dna-orange);
            color: var(--dna-ink);
          }

          .flo-dna-results__next-action--primary:hover {
            border-color: #ffa52f;
            background: #ffa52f;
          }

          .flo-dna-results__id {
            margin: 0;

            color: var(--dna-muted-soft);

            font-size: 8px;
            font-weight: 750;

            line-height: 1.4;
            letter-spacing: 0.1em;

            text-align: right;
            text-transform: uppercase;
          }

          /* ========================================
             TABLET
          ======================================== */

          @media screen and (max-width: 900px) {
            .flo-dna-results__shell {
              width:
                min(
                  calc(100% - 40px),
                  1240px
                );
            }

            .flo-dna-results__hero {
              min-height: 560px;
            }

            .flo-dna-results__intro {
              margin-left: 10vw;
            }

            .flo-dna-results__reading-head,
            .flo-dna-results__dna-head {
              grid-template-columns: 1fr;

              gap: 28px;
            }

            .flo-dna-results__reading-copy,
            .flo-dna-results__dna-copy {
              max-width: 620px;
            }

            .flo-dna-results__signals {
              grid-template-columns: 1fr;
            }

            .flo-dna-results__signal {
              min-height: 0;

              padding:
                28px
                0
                32px;
            }

            .flo-dna-results__signal
              + .flo-dna-results__signal {
              padding-left: 0;

              border-top:
                1px solid
                var(--dna-border);

              border-left: 0;
            }

            .flo-dna-results__signal-name {
              margin-top: 40px;
            }

            .flo-dna-results__dna-row,
            .flo-dna-results__dna-scale {
              grid-template-columns:
                145px
                minmax(160px, 1fr)
                64px
                90px;

              gap: 14px;
            }

            .flo-dna-results__specs {
              grid-template-columns:
                repeat(2, minmax(0, 1fr));
            }

            .flo-dna-results__spec:nth-child(n) {
              padding-left: 0;

              border-left: 0;
            }

            .flo-dna-results__spec:nth-child(even) {
              padding-left: 26px;

              border-left:
                1px solid
                rgba(0, 0, 0, 0.14);
            }

            .flo-dna-results__alternatives {
              grid-template-columns: 1fr;
            }

            .flo-dna-results__retail-meta {
              grid-template-columns:
                repeat(2, minmax(0, 1fr));
            }

            .flo-dna-results__retail-meta-item:nth-child(n) {
              padding-left: 0;

              border-left: 0;
            }

            .flo-dna-results__retail-meta-item:nth-child(even) {
              padding-left: 24px;

              border-left:
                1px solid
                var(--dna-border-soft);
            }

            .flo-dna-results__retail-comparisons {
              grid-template-columns:
                repeat(2, minmax(0, 1fr));
            }
          }

          /* ========================================
             MOBILE
          ======================================== */

          @media screen and (max-width: 599px) {
            .flo-dna-results__shell {
              width:
                min(
                  calc(100% - 28px),
                  1240px
                );

              padding-top: 28px;
            }

            .flo-dna-results__top {
              align-items: flex-start;
            }

            .flo-dna-results__status {
              max-width: 110px;

              text-align: right;
            }

            .flo-dna-results__hero {
              min-height: auto;

              padding:
                70px
                0
                84px;
            }

            .flo-dna-results__title {
              max-width: 100%;

              font-size:
                clamp(52px, 15vw, 76px);

              line-height: 0.9;
              letter-spacing: -0.065em;
            }

            .flo-dna-results__intro {
              max-width: 100%;

              margin:
                32px
                0
                0;
            }

            .flo-dna-results__reading,
            .flo-dna-results__dna {
              padding-top: 58px;
            }

            .flo-dna-results__reading-title,
            .flo-dna-results__dna-title {
              font-size:
                clamp(42px, 13vw, 62px);
            }

            .flo-dna-results__dna-row {
              grid-template-columns:
                minmax(0, 1fr)
                auto;

              gap:
                12px
                16px;

              min-height: 0;

              padding:
                20px
                0;
            }

            .flo-dna-results__dna-track {
              grid-column: 1 / -1;
              grid-row: 2;
            }

            .flo-dna-results__dna-score {
              grid-column: 2;
              grid-row: 1;
            }

            .flo-dna-results__dna-confidence {
              grid-column: 1 / -1;
              grid-row: 3;

              text-align: left;
            }

            .flo-dna-results__dna-scale {
              display: none;
            }

            .flo-dna-results__primary {
              margin-right: -14px;
              margin-left: -14px;

              padding:
                82px
                24px
                44px;
            }

            .flo-dna-results__primary::before {
              left: 24px;
            }

            .flo-dna-results__primary-head {
              grid-template-columns: 1fr;

              gap: 36px;
            }

            .flo-dna-results__primary-title {
              font-size:
                clamp(54px, 17vw, 82px);
            }

            .flo-dna-results__score {
              text-align: left;
            }

            .flo-dna-results__specs {
              grid-template-columns: 1fr;
            }

            .flo-dna-results__spec:nth-child(n) {
              min-height: 0;

              padding:
                24px
                0;

              border-left: 0;
            }

            .flo-dna-results__card {
              padding:
                32px
                24px
                36px;
            }

            .flo-dna-results__delta {
              grid-template-columns:
                74px
                minmax(0, 1fr);
            }

            .flo-dna-results__retail {
              padding-top: 76px;
            }

            .flo-dna-results__retail-head {
              grid-template-columns: 1fr;

              gap: 34px;
            }

            .flo-dna-results__retail-title {
              font-size:
                clamp(48px, 15vw, 76px);
            }

            .flo-dna-results__retail-score {
              text-align: left;
            }

            .flo-dna-results__retail-meta {
              grid-template-columns: 1fr;
            }

            .flo-dna-results__retail-meta-item:nth-child(n) {
              min-height: 0;

              padding:
                22px
                0;

              border-left: 0;
              border-bottom:
                1px solid
                var(--dna-border-soft);
            }

            .flo-dna-results__retail-comparisons {
              grid-template-columns: 1fr;
            }

            .flo-dna-results__footer {
              grid-template-columns: 1fr;

              gap: 42px;

              padding-top: 72px;
            }

            .flo-dna-results__footer-copy {
              font-size:
                clamp(21px, 6vw, 30px);

              line-height: 1.28;
            }

            .flo-dna-results__next-actions {
              display: grid;

              grid-template-columns: 1fr;
            }

            .flo-dna-results__next-action {
              width: 100%;
            }

            .flo-dna-results__id {
              text-align: left;
            }
          }
        ` }} />

        <main className="flo-dna-results">
          <div className="flo-dna-results__shell">
            <header>
              <div className="flo-dna-results__top">
                <p className="flo-dna-results__eyebrow">
                  FLO DNA · Analysis Complete
                </p>

                <p className="flo-dna-results__status">
                  Engine 1.1
                </p>
              </div>

              <div className="flo-dna-results__rule" />
            </header>

            <section className="flo-dna-results__hero">
              <h1 className="flo-dna-results__title">
                This is your FLO.
              </h1>

              <p className="flo-dna-results__intro">
                Your 48 responses have been analysed against
                the FLO DNA model. This is the racket build
                currently predicted to fit your playing
                behaviour most closely, alongside two
                controlled directional alternatives.
              </p>
            </section>

            <section className="flo-dna-results__reading">
              <div className="flo-dna-results__reading-head">
                <div>
                  <p className="flo-dna-results__card-eyebrow">
                    Behavioural Reading
                  </p>

                  <h2 className="flo-dna-results__reading-title">
                    What your DNA says.
                  </h2>
                </div>

                <p className="flo-dna-results__reading-copy">
                  {hasClearSignals
                    ? "These are the strongest directional signals in your current profile. They are not a player level or a playing-style label — they show where your answers most clearly pull the behaviour of your racket."
                    : "Your answers do not currently create strong directional signals. That means the model is keeping more of your equipment behaviour neutral rather than forcing a recommendation from weak evidence."}
                </p>
              </div>

              {hasClearSignals ? (
                <div className="flo-dna-results__signals">
                  {strongestSignals.map(
                    (
                      {
                        label,
                        score,
                        confidence,
                        interpretation,
                      },
                      index,
                    ) => (
                      <article
                        key={label}
                        className="flo-dna-results__signal"
                      >
                        <p className="flo-dna-results__signal-rank">
                          Signal 0{index + 1}
                        </p>

                        <h3 className="flo-dna-results__signal-name">
                          {label}
                        </h3>

                        <p className="flo-dna-results__signal-reading">
                          <strong>
                            {interpretation}
                          </strong>
                          {" · "}
                          {score > 0 ? "+" : ""}
                          {Math.round(score)}
                          {" · "}
                          {Math.round(confidence)}% confidence
                        </p>
                      </article>
                    ),
                  )}
                </div>
              ) : (
                <div className="flo-dna-results__unresolved">
                  <h3 className="flo-dna-results__unresolved-title">
                    No dominant signals yet.
                  </h3>

                  <p className="flo-dna-results__unresolved-copy">
                    Your answers did not create a strong enough
                    directional pull for any individual racket
                    behaviour. FLO has therefore kept your profile
                    neutral rather than forcing conclusions from
                    weak evidence.
                  </p>
                </div>
              )}
            </section>

            <section className="flo-dna-results__dna">
              <div className="flo-dna-results__dna-head">
                <div>
                  <p className="flo-dna-results__card-eyebrow">
                    Player Analysis
                  </p>

                  <h2 className="flo-dna-results__dna-title">
                    Your Player DNA
                  </h2>
                </div>

                <p className="flo-dna-results__dna-copy">
                  These ten dimensions describe the equipment
                  behaviour your answers are currently pulling
                  toward. Scores run from −100 to +100. Confidence
                  reflects how strongly and consistently your
                  answers supported each dimension.
                </p>
              </div>

              <div className="flo-dna-results__dna-grid">
                {playerDnaDimensions.map(
                  ({ label, score, confidence }) => {
                    const boundedScore = Math.max(
                      -100,
                      Math.min(100, score),
                    );

                    const barWidth =
                      Math.abs(boundedScore) / 2;

                    return (
                      <div
                        key={label}
                        className="flo-dna-results__dna-row"
                      >
                        <p className="flo-dna-results__dna-name">
                          {label}
                        </p>

                        <div className="flo-dna-results__dna-track">
                          <span className="flo-dna-results__dna-centre" />

                          <span
                            className="flo-dna-results__dna-fill"
                            style={
                              boundedScore >= 0
                                ? {
                                    left: "50%",
                                    width: `${barWidth}%`,
                                  }
                                : {
                                    right: "50%",
                                    width: `${barWidth}%`,
                                  }
                            }
                          />
                        </div>

                        <p className="flo-dna-results__dna-score">
                          {boundedScore > 0 ? "+" : ""}
                          {Math.round(boundedScore)}
                        </p>

                        <p className="flo-dna-results__dna-confidence">
                          {Math.round(confidence)}% confidence
                        </p>
                      </div>
                    );
                  },
                )}
              </div>

              <div className="flo-dna-results__dna-scale">
                <span />

                <div className="flo-dna-results__dna-scale-track">
                  <span>−100</span>
                  <span>0</span>
                  <span>+100</span>
                </div>

                <span />
                <span />
              </div>
            </section>

            {bestMatch && (
              <section className="flo-dna-results__primary">
                <div className="flo-dna-results__primary-head">
                  <div>
                    <p className="flo-dna-results__card-eyebrow">
                      Primary Recommendation
                    </p>

                    <h2 className="flo-dna-results__primary-title">
                      Best Match
                    </h2>

                    <p className="flo-dna-results__card-build">
                      Build{" "}
                      {bestMatch.scoreBreakdown?.buildId ??
                        "—"}
                    </p>
                  </div>

                  <p className="flo-dna-results__score">
                    {Math.round(
                      bestMatch.equipmentMatchScore,
                    )}
                    %
                    <span>Player Match</span>
                  </p>
                </div>

                <div className="flo-dna-results__specs">
                  {[
                    ["Face", bestMatch.surface],
                    ["Foam", bestMatch.foam],
                    [
                      "Internal",
                      bestMatch.internalTechnology,
                    ],
                    ["Texture", bestMatch.texture],
                    [
                      "Holes",
                      bestMatch.holes?.toString(),
                    ],
                    ["Weight", bestMatch.weight],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flo-dna-results__spec"
                    >
                      <p className="flo-dna-results__spec-label">
                        {label}
                      </p>

                      <p className="flo-dna-results__spec-value">
                        {value || "—"}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flo-dna-results__build-action">
                  <button
                    type="button"
                    className="flo-dna-results__build-button"
                    disabled={Boolean(startingConfiguratorId)}
                    onClick={() =>
                      void startConfigurator(bestMatch.id)
                    }
                  >
                    <span>
                      {startingConfiguratorId === bestMatch.id
                        ? "Preparing Your Build"
                        : "Build My Racket"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </section>
            )}

            {configuratorError && (
              <p
                className="flo-dna-results__configurator-error"
                role="alert"
              >
                {configuratorError}
              </p>
            )}

            <section className="flo-dna-results__alternatives">
              {recommendationCards
                .slice(1)
                .map(
                  ({
                    eyebrow,
                    title,
                    recommendation,
                  }) => {
                    if (!recommendation) {
                      return null;
                    }

                    const changes =
                      getRecommendationChanges(
                        recommendation,
                      );

                    return (
                      <article
                        key={title}
                        className="flo-dna-results__card"
                      >
                        <p className="flo-dna-results__card-eyebrow">
                          {eyebrow}
                        </p>

                        <h2 className="flo-dna-results__card-title">
                          {title}
                        </h2>

                        <p className="flo-dna-results__card-build">
                          Build{" "}
                          {recommendation
                            .scoreBreakdown?.buildId ?? "—"}
                          {" · Directional Variant"}
                        </p>

                        {changes.length > 0 ? (
                          <>
                            <p className="flo-dna-results__delta-summary">
                              {changes.length}{" "}
                              {changes.length === 1
                                ? "change"
                                : "changes"}{" "}
                              from your Best Match
                            </p>

                            <div className="flo-dna-results__delta-list">
                              {changes.map(
                                ({
                                  label,
                                  from,
                                  to,
                                }) => (
                                  <div
                                    key={label}
                                    className="flo-dna-results__delta"
                                  >
                                    <p className="flo-dna-results__delta-label">
                                      {label}
                                    </p>

                                    <p className="flo-dna-results__delta-change">
                                      <span>
                                        {from ?? "—"}
                                      </span>

                                      <span
                                        className="flo-dna-results__delta-arrow"
                                        aria-hidden="true"
                                      >
                                        →
                                      </span>

                                      <strong>
                                        {to ?? "—"}
                                      </strong>
                                    </p>
                                  </div>
                                ),
                              )}
                            </div>
                          </>
                        ) : (
                          <p className="flo-dna-results__delta-none">
                            Under the current engine rules,
                            this directional variant resolves
                            to the same component specification
                            as your Best Match.
                          </p>
                        )}

                        <div className="flo-dna-results__build-action">
                          <button
                            type="button"
                            className="flo-dna-results__build-button flo-dna-results__build-button--secondary"
                            disabled={Boolean(startingConfiguratorId)}
                            onClick={() =>
                              void startConfigurator(
                                recommendation.id,
                              )
                            }
                          >
                            <span>
                              {startingConfiguratorId ===
                              recommendation.id
                                ? "Preparing Your Build"
                                : "Build This Racket"}
                            </span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </article>
                    );
                  },
                )}
            </section>

            {submissionResult.retailMatch && (
              <section className="flo-dna-results__retail">
                <div className="flo-dna-results__retail-head">
                  <div>
                    <p className="flo-dna-results__card-eyebrow">
                      Closest FLO Racket
                    </p>

                    <h2 className="flo-dna-results__retail-title">
                      {submissionResult.retailMatch.racket.name}
                    </h2>

                    <p className="flo-dna-results__retail-copy">
                      The closest ready-made racket in the current
                      FLO range to your predicted custom build.
                    </p>
                  </div>

                  <p className="flo-dna-results__retail-score">
                    {Math.round(
                      submissionResult.retailMatch.similarityScore,
                    )}
                    %

                    <span>
                      Known-Spec Match
                    </span>

                    <small>
                      {Math.round(
                        submissionResult.retailMatch.coveragePercentage,
                      )}
                      % spec coverage
                    </small>
                  </p>
                </div>

                <div className="flo-dna-results__retail-meta">
                  <div className="flo-dna-results__retail-meta-item">
                    <p className="flo-dna-results__spec-label">
                      Series
                    </p>

                    <p className="flo-dna-results__retail-meta-value">
                      {submissionResult.retailMatch.racket.series}
                    </p>
                  </div>

                  <div className="flo-dna-results__retail-meta-item">
                    <p className="flo-dna-results__spec-label">
                      Shape
                    </p>

                    <p className="flo-dna-results__retail-meta-value">
                      {submissionResult.retailMatch.racket.shape}
                    </p>
                  </div>

                  <div className="flo-dna-results__retail-meta-item">
                    <p className="flo-dna-results__spec-label">
                      Compared
                    </p>

                    <p className="flo-dna-results__retail-meta-value">
                      {submissionResult.retailMatch.comparableComponents}
                      /6 confirmed specs
                    </p>
                  </div>

                  <div className="flo-dna-results__retail-meta-item">
                    <p className="flo-dna-results__spec-label">
                      Exact Matches
                    </p>

                    <p className="flo-dna-results__retail-meta-value">
                      {submissionResult.retailMatch.exactMatches}
                    </p>
                  </div>
                </div>

                <div className="flo-dna-results__retail-comparisons">
                  {submissionResult.retailMatch.comparisons.map(
                    (comparison) => (
                      <div
                        key={comparison.group}
                        className="flo-dna-results__retail-comparison"
                      >
                        <p className="flo-dna-results__retail-comparison-label">
                          {comparison.group}
                        </p>

                        <p className="flo-dna-results__retail-comparison-value">
                          {comparison.retail}

                          {comparison.exactMatch && (
                            <span>Exact</span>
                          )}
                        </p>
                      </div>
                    ),
                  )}
                </div>

                <p className="flo-dna-results__retail-note">
                  The match percentage compares only the technical
                  specifications currently confirmed for this FLO racket.
                  Spec coverage shows how much of the six-component DNA
                  build can currently be compared. Shape is shown for
                  context and is not yet included in the matching score.
                </p>
              </section>
            )}

            <footer className="flo-dna-results__footer">
              <div>
                <p className="flo-dna-results__footer-copy">
                  Your DNA recommendation is a starting point,
                  not a rulebook. Take this predicted build into
                  FLO Optimisation and refine it, or ignore the
                  recommendation and build your racket from the
                  ground up using your own judgement.
                </p>

                <div className="flo-dna-results__next-actions">
                  <a
                    className="flo-dna-results__next-action flo-dna-results__next-action--primary"
                    href={
                      "https://" +
                      shopifyContext.shop +
                      "/apps/dna/optimise/" +
                      "#mode=dna&dnaTestId=" +
                      encodeURIComponent(
                        submissionResult.dnaTestId,
                      )
                    }
                  >
                    Optimise My DNA Build
                  </a>

                  <a
                    className="flo-dna-results__next-action"
                    href={
                      "https://" +
                      shopifyContext.shop +
                      "/apps/dna/optimise/" +
                      "#mode=scratch&dnaTestId=" +
                      encodeURIComponent(
                        submissionResult.dnaTestId,
                      )
                    }
                  >
                    Build From Scratch
                  </a>
                </div>
              </div>

              <p className="flo-dna-results__id">
                DNA Test {submissionResult.dnaTestId}
              </p>
            </footer>
          </div>
        </main>
      </>
    );
  }

  if (stage === "setup") {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: `
          .flo-dna-setup {
            --dna-bg: #050505;
            --dna-panel: #0b0b0b;
            --dna-text: #f5f2eb;
            --dna-muted: #8d8d8d;
            --dna-border: #292929;
            --dna-orange: #ff8c00;

            min-height: 100vh;
            background: var(--dna-bg);
            color: var(--dna-text);
            font-family:
              "Helvetica Neue",
              Helvetica,
              Arial,
              sans-serif;
          }

          .flo-dna-setup *,
          .flo-dna-setup *::before,
          .flo-dna-setup *::after {
            box-sizing: border-box;
          }

          .flo-dna-setup__shell {
            width: min(1180px, calc(100% - 48px));
            margin-inline: auto;
            padding:
              clamp(44px, 6vw, 82px)
              0
              clamp(70px, 10vw, 130px);
          }

          .flo-dna-setup__top {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            align-items: flex-start;
          }

          .flo-dna-setup__eyebrow,
          .flo-dna-setup__count,
          .flo-dna-setup__label,
          .flo-dna-setup__status {
            margin: 0;
            font-size: 10px;
            font-weight: 800;
            line-height: 1.2;
            letter-spacing: 0.14em;
            text-transform: uppercase;
          }

          .flo-dna-setup__eyebrow,
          .flo-dna-setup__label {
            color: var(--dna-orange);
          }

          .flo-dna-setup__count,
          .flo-dna-setup__status {
            color: var(--dna-muted);
          }

          .flo-dna-setup__rule {
            width: 100%;
            height: 1px;
            margin-top: 24px;
            background: var(--dna-border);
          }

          .flo-dna-setup__content {
            max-width: 980px;
            margin-top: clamp(66px, 9vw, 118px);
          }

          .flo-dna-setup__title {
            max-width: 900px;
            margin:
              20px
              0
              0;

            color: var(--dna-text);
            font-size: clamp(42px, 6.3vw, 84px);
            font-weight: 750;
            line-height: 0.95;
            letter-spacing: -0.055em;
          }

          .flo-dna-setup__intro {
            max-width: 620px;
            margin:
              28px
              0
              0;

            color: var(--dna-muted);
            font-size: 15px;
            line-height: 1.65;
          }

          .flo-dna-setup__fields {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px 18px;
            margin-top: clamp(52px, 7vw, 76px);
          }

          .flo-dna-setup__field {
            display: grid;
            gap: 11px;
          }

          .flo-dna-setup__field--wide {
            grid-column: 1 / -1;
          }

          .flo-dna-setup__field-label {
            color: var(--dna-muted);
            font-size: 10px;
            font-weight: 800;
            line-height: 1.2;
            letter-spacing: 0.12em;
            text-transform: uppercase;
          }

          .flo-dna-setup__input {
            width: 100%;
            min-height: 58px;
            padding: 0 16px;

            border: 1px solid var(--dna-border);
            border-radius: 0;
            outline: none;

            background: var(--dna-panel);
            color: var(--dna-text);

            font: inherit;
            font-size: 15px;

            transition:
              border-color 160ms ease,
              background-color 160ms ease;
          }

          .flo-dna-setup__input::placeholder {
            color: #5f5f5f;
          }

          .flo-dna-setup__input:focus {
            border-color: var(--dna-orange);
            background: #0e0e0e;
          }

          .flo-dna-setup__shape-options {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 8px;
          }

          .flo-dna-setup__shape-option {
            min-height: 58px;
            padding: 0 14px;

            border: 1px solid var(--dna-border);
            border-radius: 0;

            background: var(--dna-panel);
            color: var(--dna-muted);

            cursor: pointer;

            font: inherit;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.08em;
            text-transform: uppercase;

            transition:
              border-color 160ms ease,
              background-color 160ms ease,
              color 160ms ease;
          }

          .flo-dna-setup__shape-option:hover {
            border-color: #555;
            color: var(--dna-text);
          }

          .flo-dna-setup__shape-option--selected {
            border-color: var(--dna-orange);
            background: rgba(255, 140, 0, 0.08);
            color: var(--dna-orange);
          }

          .flo-dna-setup__footer {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            align-items: center;

            margin-top: clamp(52px, 7vw, 76px);
            padding-top: 22px;

            border-top: 1px solid var(--dna-border);
          }

          .flo-dna-setup__button {
            min-height: 50px;
            padding: 0 24px;

            border: 1px solid var(--dna-orange);
            background: var(--dna-orange);
            color: #111;

            cursor: pointer;

            font: inherit;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 0.12em;
            text-transform: uppercase;
          }

          .flo-dna-setup__button:disabled {
            cursor: not-allowed;
            opacity: 0.28;
          }

          @media screen and (max-width: 700px) {
            .flo-dna-setup__shell {
              width: min(calc(100% - 28px), 1180px);
            }

            .flo-dna-setup__fields {
              grid-template-columns: 1fr;
            }

            .flo-dna-setup__field--wide {
              grid-column: auto;
            }

            .flo-dna-setup__footer {
              display: grid;
              grid-template-columns: 1fr;
            }

            .flo-dna-setup__button {
              width: 100%;
            }
          }
        ` }} />

        <main className="flo-dna-setup">
          <div className="flo-dna-setup__shell">
            <header>
              <div className="flo-dna-setup__top">
                <p className="flo-dna-setup__eyebrow">
                  FLO DNA · Player Setup
                </p>

                <p className="flo-dna-setup__count">
                  00 / {QUESTIONNAIRE_V1_0.length}
                </p>
              </div>

              <div className="flo-dna-setup__rule" />
            </header>

            <section className="flo-dna-setup__content">
              <p className="flo-dna-setup__label">
                Before we begin
              </p>

              <h1 className="flo-dna-setup__title">
                Tell us who we&rsquo;re building for.
              </h1>

              <p className="flo-dna-setup__intro">
                Your details connect this DNA test to your FLO player
                profile. Your answers will then be analysed against the
                complete FLO DNA model to build your racket recommendation.
              </p>

              <div className="flo-dna-setup__fields">
                <label className="flo-dna-setup__field">
                  <span className="flo-dna-setup__field-label">
                    First name
                  </span>

                  <input
                    className="flo-dna-setup__input"
                    type="text"
                    autoComplete="given-name"
                    value={playerSetup.firstName}
                    onChange={(event) =>
                      setPlayerSetup((previous) => ({
                        ...previous,
                        firstName: event.target.value,
                      }))
                    }
                    placeholder="First name"
                  />
                </label>

                <label className="flo-dna-setup__field">
                  <span className="flo-dna-setup__field-label">
                    Last name
                  </span>

                  <input
                    className="flo-dna-setup__input"
                    type="text"
                    autoComplete="family-name"
                    value={playerSetup.lastName}
                    onChange={(event) =>
                      setPlayerSetup((previous) => ({
                        ...previous,
                        lastName: event.target.value,
                      }))
                    }
                    placeholder="Last name"
                  />
                </label>

                <label className="flo-dna-setup__field">
                  <span className="flo-dna-setup__field-label">
                    Email
                  </span>

                  <input
                    className="flo-dna-setup__input"
                    type="email"
                    autoComplete="email"
                    value={playerSetup.email}
                    onChange={(event) =>
                      setPlayerSetup((previous) => ({
                        ...previous,
                        email: event.target.value,
                      }))
                    }
                    placeholder="you@example.com"
                  />
                </label>

                <label className="flo-dna-setup__field">
                  <span className="flo-dna-setup__field-label">
                    Country
                  </span>

                  <input
                    className="flo-dna-setup__input"
                    type="text"
                    autoComplete="country-name"
                    value={playerSetup.country}
                    onChange={(event) =>
                      setPlayerSetup((previous) => ({
                        ...previous,
                        country: event.target.value,
                      }))
                    }
                    placeholder="Country"
                  />
                </label>

                <div className="flo-dna-setup__field flo-dna-setup__field--wide">
                  <span className="flo-dna-setup__field-label">
                    Preferred Shape
                  </span>

                  <div className="flo-dna-setup__shape-options">
                    {[
                      ["ROUND", "Round"],
                      ["TEARDROP", "Teardrop"],
                      ["DIAMOND", "Diamond"],
                    ].map(([value, label]) => {
                      const shape = value as "ROUND" | "TEARDROP" | "DIAMOND";
                      const selected =
                        playerSetup.preferredShapes.includes(shape);

                      return (
                        <button
                          key={shape}
                          type="button"
                          className={`flo-dna-setup__shape-option${
                            selected
                              ? " flo-dna-setup__shape-option--selected"
                              : ""
                          }`}
                          onClick={() =>
                            setPlayerSetup((previous) => ({
                              ...previous,
                              preferredShapes: selected
                                ? previous.preferredShapes.filter(
                                    (item) => item !== shape,
                                  )
                                : [...previous.preferredShapes, shape],
                            }))
                          }
                        >
                          {label}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      className={`flo-dna-setup__shape-option${
                        playerSetup.preferredShapes.length === 0
                          ? " flo-dna-setup__shape-option--selected"
                          : ""
                      }`}
                      onClick={() =>
                        setPlayerSetup((previous) => ({
                          ...previous,
                          preferredShapes: [],
                        }))
                      }
                    >
                      No Preference
                    </button>
                  </div>
                </div>
              </div>

              <footer className="flo-dna-setup__footer">
                <p className="flo-dna-setup__status">
                  {playerSetup.shopifyCustomerId
                    ? "Shopify customer linked"
                    : "Guest player"}
                </p>

                <button
                  type="button"
                  className="flo-dna-setup__button"
                  disabled={!setupReady}
                  onClick={() => setStage("questions")}
                >
                  Begin DNA Test
                </button>
              </footer>
            </section>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .flo-dna-test {
          --dna-bg: #050505;
          --dna-panel: #0b0b0b;
          --dna-text: #f5f2eb;
          --dna-muted: #8d8d8d;
          --dna-border: #292929;
          --dna-orange: #ff8c00;

          min-height: 100vh;
          background: var(--dna-bg);
          color: var(--dna-text);

          font-family:
            "Helvetica Neue",
            Helvetica,
            Arial,
            sans-serif;
        }

        .flo-dna-test *,
        .flo-dna-test *::before,
        .flo-dna-test *::after {
          box-sizing: border-box;
        }

        .flo-dna-test__shell {
          width: min(1180px, calc(100% - 48px));
          margin-inline: auto;
          padding:
            clamp(44px, 6vw, 82px)
            0
            clamp(70px, 10vw, 130px);
        }

        .flo-dna-test__top {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr)
            auto;
          gap: 30px;
          align-items: start;
        }

        .flo-dna-test__eyebrow {
          margin: 0;

          color: var(--dna-orange);

          font-size: 10px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: 0.16em;

          text-transform: uppercase;
        }

        .flo-dna-test__count {
          margin: 0;

          color: var(--dna-muted);

          font-size: 10px;
          font-weight: 700;
          line-height: 1.2;
          letter-spacing: 0.12em;

          text-transform: uppercase;
        }

        .flo-dna-test__progress {
          position: relative;

          width: 100%;
          height: 1px;

          margin-top: 24px;

          background: var(--dna-border);

          overflow: hidden;
        }

        .flo-dna-test__progress-bar {
          position: absolute;
          inset: 0 auto 0 0;

          height: 100%;

          background: var(--dna-orange);

          transition: width 220ms ease;
        }

        .flo-dna-test__question {
          max-width: 960px;

          margin-top:
            clamp(68px, 10vw, 128px);
        }

        .flo-dna-test__meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: center;

          margin-bottom: 24px;
        }

        .flo-dna-test__number,
        .flo-dna-test__section {
          margin: 0;

          font-size: 10px;
          font-weight: 750;
          line-height: 1.2;
          letter-spacing: 0.13em;

          text-transform: uppercase;
        }

        .flo-dna-test__number {
          color: var(--dna-orange);
        }

        .flo-dna-test__section {
          color: var(--dna-muted);
        }

        .flo-dna-test__divider {
          width: 24px;
          height: 1px;

          background: var(--dna-border);
        }

        .flo-dna-test__statement {
          max-width: 950px;

          margin: 0;

          color: var(--dna-text);

          font-size:
            clamp(38px, 5.3vw, 76px);

          font-weight: 750;
          line-height: 0.98;
          letter-spacing: -0.055em;
        }

        .flo-dna-test__answers {
          display: grid;
          grid-template-columns:
            repeat(5, minmax(0, 1fr));

          gap: 8px;

          margin-top:
            clamp(50px, 7vw, 78px);
        }

        .flo-dna-test__answer {
          min-height: 116px;

          padding: 18px;

          color: var(--dna-muted);

          background: var(--dna-panel);

          border:
            1px solid
            var(--dna-border);

          cursor: pointer;

          font: inherit;
          text-align: left;

          transition:
            border-color 160ms ease,
            color 160ms ease,
            background-color 160ms ease,
            transform 160ms ease;
        }

        .flo-dna-test__answer:hover {
          color: var(--dna-text);

          border-color: #565656;

          transform: translateY(-2px);
        }

        .flo-dna-test__answer[data-selected="true"] {
          color: #111;

          background: var(--dna-orange);

          border-color: var(--dna-orange);
        }

        .flo-dna-test__answer-value {
          display: block;

          margin-bottom: 30px;

          font-size: 10px;
          font-weight: 800;
          line-height: 1;

          opacity: 0.72;
        }

        .flo-dna-test__answer-label {
          display: block;

          font-size: 12px;
          font-weight: 700;
          line-height: 1.35;
          letter-spacing: 0.02em;
        }

        .flo-dna-test__footer {
          display: flex;
          justify-content: space-between;
          gap: 18px;
          align-items: center;

          margin-top:
            clamp(50px, 7vw, 78px);

          padding-top: 22px;

          border-top:
            1px solid
            var(--dna-border);
        }

        .flo-dna-test__status {
          margin: 0;

          color: var(--dna-muted);

          font-size: 10px;
          font-weight: 650;
          line-height: 1.4;
          letter-spacing: 0.09em;

          text-transform: uppercase;
        }

        .flo-dna-test__nav {
          display: flex;
          gap: 8px;
        }

        .flo-dna-test__button {
          min-height: 48px;

          padding: 0 22px;

          border:
            1px solid
            var(--dna-border);

          background: transparent;

          color: var(--dna-text);

          cursor: pointer;

          font: inherit;

          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.12em;

          text-transform: uppercase;

          transition:
            background-color 160ms ease,
            border-color 160ms ease,
            color 160ms ease;
        }

        .flo-dna-test__button:hover:not(:disabled) {
          border-color: var(--dna-text);
        }

        .flo-dna-test__button--primary {
          min-width: 136px;

          color: #111;

          background: var(--dna-orange);

          border-color: var(--dna-orange);
        }

        .flo-dna-test__button:disabled {
          cursor: not-allowed;
          opacity: 0.28;
        }

        @media screen and (max-width: 840px) {
          .flo-dna-test__answers {
            grid-template-columns: 1fr;
          }

          .flo-dna-test__answer {
            display: grid;
            grid-template-columns:
              30px
              minmax(0, 1fr);
            gap: 12px;
            align-items: center;

            min-height: 64px;
          }

          .flo-dna-test__answer-value {
            margin: 0;
          }
        }

        @media screen and (max-width: 599px) {
          .flo-dna-test__shell {
            width:
              min(
                calc(100% - 28px),
                1180px
              );
          }

          .flo-dna-test__statement {
            font-size:
              clamp(34px, 10.5vw, 52px);
          }

          .flo-dna-test__footer {
            display: grid;
            grid-template-columns: 1fr;
          }

          .flo-dna-test__nav {
            display: grid;
            grid-template-columns:
              1fr
              1fr;
          }

          .flo-dna-test__button {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .flo-dna-test__progress-bar,
          .flo-dna-test__answer,
          .flo-dna-test__button {
            transition: none;
          }
        }
      ` }} />

      <main className="flo-dna-test">
        <div className="flo-dna-test__shell">
          <header>
            <div className="flo-dna-test__top">
              <p className="flo-dna-test__eyebrow">
                FLO DNA · {currentQuestion.section}
              </p>

              <p className="flo-dna-test__count">
                {currentIndex + 1} /{" "}
                {QUESTIONNAIRE_V1_0.length}
              </p>
            </div>

            <div className="flo-dna-test__progress">
              <span
                className="flo-dna-test__progress-bar"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>
          </header>

          <section className="flo-dna-test__question">
            <div className="flo-dna-test__meta">
              <p className="flo-dna-test__number">
                {currentQuestion.id}
              </p>

              <span className="flo-dna-test__divider" />

              <p className="flo-dna-test__section">
                {currentQuestion.section}
              </p>
            </div>

            <h1 className="flo-dna-test__statement">
              {currentQuestion.statement}
            </h1>

            <div className="flo-dna-test__answers">
              {RESPONSE_OPTIONS.map(
                ({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    className="flo-dna-test__answer"
                    data-selected={
                      selectedValue === value
                    }
                    aria-pressed={
                      selectedValue === value
                    }
                    onClick={() =>
                      selectResponse(value)
                    }
                  >
                    <span className="flo-dna-test__answer-value">
                      {value > 0
                        ? `+${value}`
                        : value}
                    </span>

                    <span className="flo-dna-test__answer-label">
                      {label}
                    </span>
                  </button>
                ),
              )}
            </div>
          </section>

          <footer className="flo-dna-test__footer">
            <p className="flo-dna-test__status">
              {submissionError
                ? submissionError
                : submissionSucceeded
                  ? "FLO DNA analysis complete."
                  : isSubmitting
                    ? "Analysing your Player DNA..."
                    : `${answeredCount} of ${QUESTIONNAIRE_V1_0.length} answered`}
            </p>

            <div className="flo-dna-test__nav">
              <button
                type="button"
                className="flo-dna-test__button"
                disabled={currentIndex === 0}
                onClick={goBack}
              >
                Back
              </button>

              <button
                type="button"
                className="flo-dna-test__button flo-dna-test__button--primary"
                disabled={
                  selectedValue === undefined ||
                  isSubmitting ||
                  submissionSucceeded
                }
                onClick={
                  isLastQuestion
                    ? submitDnaTest
                    : goForward
                }
              >
                {isLastQuestion
                  ? isSubmitting
                    ? "Analysing..."
                    : submissionSucceeded
                      ? "Complete"
                      : "Complete DNA Test"
                  : "Continue"}
              </button>
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
