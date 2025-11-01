import { useState } from "react";
import Header from "../Header";

export default function HeaderExample() {
  const [language, setLanguage] = useState("en");

  return (
    <Header 
      currentLanguage={language} 
      onLanguageChange={(lang) => {
        setLanguage(lang);
        console.log("Language changed to:", lang);
      }} 
    />
  );
}
