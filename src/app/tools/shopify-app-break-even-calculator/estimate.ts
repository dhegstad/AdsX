export const example = {
  tasks: "30", minutes: "3", hourly: "24", fee: "16.99",
  usage: "0", upkeep: "6", setup: "36", months: "6",
};

export type EstimateInputs = typeof example;
export type Field = keyof EstimateInputs;

export function estimate(inputs: EstimateInputs) {
  const errors: Partial<Record<Field, string>> = {};
  for (const key of Object.keys(example) as Field[]) {
    const value = inputs[key].trim();
    const whole = key === "tasks" || key === "months";
    const max = key === "months" ? 120 : key === "minutes" ? 1440 : 1000000;
    const min = key === "months" ? 1 : 0;
    const valid = whole ? /^\d+$/.test(value) : /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value);
    if (!valid || Number(value) < min || Number(value) > max) {
      errors[key] = whole
        ? `Use a whole number from ${min} to ${max}.`
        : `Enter 0 to ${max}, with up to two decimal places.`;
    }
  }
  if (Object.keys(errors).length) return {errors, result: null};

  // Keep cents and hundredths of minutes as integers until after rounding up
  // the break-even count. There are 6,000 hundredths of a minute in an hour.
  const scaled = (key: Field) => Math.round(Number(inputs[key]) * 100);
  const tasks = Number(inputs.tasks);
  const months = Number(inputs.months);
  const fixed = (scaled("fee") + scaled("upkeep")) * months + scaled("setup");
  const timeValue = scaled("minutes") * scaled("hourly");
  const contribution = timeValue - scaled("usage") * 6000;
  const threshold = contribution <= 0 ? null : Math.ceil(fixed * 6000 / (months * contribution));
  const saved = timeValue * tasks / 600000;
  const cost = (fixed / months + scaled("usage") * tasks) / 100;
  const net = (contribution * tasks - fixed * 6000 / months) / 600000;
  return {errors, result: {threshold, saved, cost, net, minutes: scaled("minutes") * tasks / 100}};
}
