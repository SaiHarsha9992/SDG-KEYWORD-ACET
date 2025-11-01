import React, { useState, useEffect } from "react";
import { sdgData } from "./sdgData";
import SdgKeywordList from "./SdgKeywordList";
import mammoth from "mammoth";

import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function App() {
  const [lastResult, setLastResult] = useState(null);
  const [activeTab, setActiveTab] = useState("search");
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    const handleScroll = () => setShowScrollButton(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const runSearch = (text) => {
    setStatusMessage("Analyzing keywords...");
    const normalizedInput = text.toLowerCase();
    let matchedSdgs = {};
    let allFoundKeywords = new Set();

    for (const sdgKey in sdgData) {
      const sdg = sdgData[sdgKey];
      let foundKeywords = new Set();

      sdg.keywords.forEach((keyword) => {
        if (normalizedInput.includes(keyword.toLowerCase())) {
          foundKeywords.add(keyword);
          allFoundKeywords.add(keyword);
        }
      });

      if (foundKeywords.size > 0) {
        matchedSdgs[sdgKey] = {
          ...sdg,
          foundKeywords: Array.from(foundKeywords),
          count: foundKeywords.size,
        };
      }
    }

    setLastResult({
      matchedSdgs,
      allKeywords: Array.from(allFoundKeywords),
    });
    setIsLoading(false);
    setStatusMessage("");
  };

  // --- File handler ---
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsLoading(true);
    setLastResult(null);
    setFileName(file.name);
    setStatusMessage("Reading file...");

    try {
      const arrayBuffer = await file.arrayBuffer();
      let text = "";

      if (file.type === "application/pdf") {
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let allText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item) => item.str)
            .join(" ")
            .replace(/\s+/g, " ");
          allText += pageText + "\n";
        }

        text = allText.trim();
      }

      else if (
        file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      }

      else if (file.type === "application/msword") {
        setStatusMessage(
          "Error: .doc files are not supported. Please use .docx or .pdf."
        );
        setIsLoading(false);
        return;
      } else {
        setStatusMessage(`Error: Unsupported file type (${file.type})`);
        setIsLoading(false);
        return;
      }

      if (!text.trim()) {
        throw new Error("No readable text found in file.");
      }

      runSearch(text);
    } catch (err) {
      console.error("File read error:", err);
      setStatusMessage(`Error: Could not read file. ${err.message}`);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8f8] font-sans text-gray-800">
      <div className="max-w-7xl mx-auto py-4 px-4 md:px-8">
        <div className="mb-2 text-center">
          <img
            src={"/aditya-logo.png"}
            alt="ADITYA College of Engineering & Technology Logo"
            className="h-24 mx-auto object-contain"
          />
        </div>

        <div className="flex justify-center border-b-2 border-[#E76B00]/40 mb-2">
          <button
            className={`py-3 px-8 text-lg font-semibold ${
              activeTab === "search"
                ? "border-b-4 border-[#E76B00] text-[#E76B00]"
                : "text-gray-500 hover:text-[#E76B00]"
            }`}
            onClick={() => setActiveTab("search")}
          >
            SDG Search Tool
          </button>
          <button
            className={`py-3 px-8 text-lg font-semibold ${
              activeTab === "keywords"
                ? "border-b-4 border-[#E76B00] text-[#E76B00]"
                : "text-gray-500 hover:text-[#E76B00]"
            }`}
            onClick={() => setActiveTab("keywords")}
          >
            Full Keywords List
          </button>
        </div>
        {activeTab === "search" && (
          <div className="bg-white p-6 md:p-10 rounded-xl shadow-2xl">
            <header className="mb-6 text-center">
              <h1 className="text-4xl font-extrabold text-[#E76B00] mb-3">
                Sustainable Development Goals Analyzer
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Upload your .pdf or .docx research file to identify relevant
                SDGs.
              </p>
            </header>

            <div className="mb-4 text-center">
              <label
                htmlFor="file-upload"
                className={`cursor-pointer px-10 py-3 bg-[#E76B00] text-white text-xl font-bold rounded-lg shadow-lg transition-all duration-300 ${
                  isLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#d16100]"
                }`}
              >
                {isLoading ? "Processing..." : "Upload .pdf or .docx File"}
              </label>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                disabled={isLoading}
              />

              <div className="h-8 mt-4">
                {statusMessage && (
                  <p
                    className={`text-lg ${
                      statusMessage.startsWith("Error:")
                        ? "text-red-600"
                        : "text-gray-600"
                    }`}
                  >
                    {statusMessage}
                  </p>
                )}
              </div>
            </div>

            {lastResult && (
              <div>
                <div className="mb-8 pb-6 border-b-2 border-gray-200 text-center">
                  <h2 className="text-3xl font-bold text-gray-800 mb-3">
                    Analysis Results
                  </h2>
                  <p className="text-gray-600 mt-2 text-lg">
                    Found{" "}
                    <strong className="text-[#E76B00]">
                      {lastResult.allKeywords.length}
                    </strong>{" "}
                    unique keywords.
                  </p>
                  <p className="text-sm text-gray-500 mt-4 px-4">
                    <strong className="text-gray-700">Keywords:</strong>{" "}
                    {lastResult.allKeywords.join(" | ")}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {Object.entries(lastResult.matchedSdgs).map(
                    ([sdgKey, sdg]) => (
                      <div
                        key={sdgKey}
                        className="border rounded-lg shadow-md overflow-hidden transition-all duration-300"
                      >
                        <img
                          src={"/" + sdg.imageName}
                          alt={sdg.title}
                          className="w-full h-auto object-cover"
                        />
                        <div className="p-4 bg-white">
                          <h3 className="text-lg font-bold text-gray-800 mb-2">
                            {sdg.title}
                          </h3>
                          <p className="font-bold text-gray-700 border-b pb-2 mb-2 text-sm">
                            Total: {sdg.count}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {sdg.foundKeywords.map((kw, i) => (
                              <span
                                key={i}
                                className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium text-white ${sdg.colorClass}`}
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "keywords" && <SdgKeywordList />}
      </div>

        <button
        onClick={scrollToTop}
        className={`${
          showScrollButton ? 'opacity-100' : 'opacity-0'
        } fixed bottom-8 right-8 bg-[#E76B00] text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-opacity duration-300 hover:bg-[#d16100]`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

export default App;
