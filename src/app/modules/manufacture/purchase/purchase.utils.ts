import { Purchase } from "./purchase.model";


export const generateInvoiceId = async (): Promise<string> => {
  const lastInvoice = await Purchase.findOne(
    {},
    {},
    { sort: { invoice_id: -1 } }
  );


  if (!lastInvoice || !lastInvoice.invoice_id) {
    return "IV-000001";
  }


  const numericPart = lastInvoice.invoice_id.replace("IV-", "");


  const nextNumber = (parseInt(numericPart, 6) + 1)
    .toString()
    .padStart(6, "0");

  return `IV-${nextNumber}`;
};
