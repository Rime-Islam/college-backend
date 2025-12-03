// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseImageField = (val: any ) => {
  if (!val) return val;
  if (typeof val === "object") return val;

  try {
    return JSON.parse(val);
  } catch {
    return { location: val };
  }
};


export default parseImageField