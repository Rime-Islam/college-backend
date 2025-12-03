export const calculateBalanceType = ({
  balance_type,
  add_remove_balance,
  previousBalance,
}: {
  balance_type: "add" | "deduct";
  add_remove_balance: number;
  previousBalance: number;
}) => {
  const changeAmount =
    balance_type === "add" ? add_remove_balance : add_remove_balance * -1;

  return previousBalance + changeAmount;
};
