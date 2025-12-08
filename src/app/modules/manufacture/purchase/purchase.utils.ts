import { Purchase } from "./purchase.model";


export const generateInvoiceId = async (): Promise<string> => {
  const lastInvoice = await Purchase.findOne(
    {},
    {},
    { sort: { invoice_id: -1 } }
  );


  if (!lastInvoice || !lastInvoice.invoice_id) {
    return "IV0001";
  }


  const numericPart = lastInvoice.invoice_id.replace("IV", "");


  const nextNumber = (parseInt(numericPart, 10) + 1)
    .toString()
    .padStart(4, "0");

  return `IV${nextNumber}`;
};
