import { useContext } from "react";
import RocketContext from "./RocketContext";

export const useRockets = () => {
  const context = useContext(RocketContext);

  if (!context) {
    throw new Error(
      "useRockets must be used within RocketProvider"
    );
  }

  return context;
};