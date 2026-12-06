
import { useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import Button from "../../components/ui/button/Button";
import { useConvertKonePackingList } from "../../queries/useKonePackingList";

export default function KonePackingListConversion() {
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [validationErrors, setValidationErrors] = useState([]);

    const convertMutation = useConvertKonePackingList();
    const navigate = useNavigate();

    const handleFileChange = (event) => {
        const files = Array.from(event.target.files || []);

        setValidationErrors([]);

        const invalidFiles = files.filter(
            file => !file.name.toLowerCase().endsWith(".pdf")
        );

        if (invalidFiles.length > 0) {
            setValidationErrors([
                "Only PDF files are allowed."
            ]);
            event.target.value = "";
            return;
        }

        setSelectedFiles(files);
    };

    const removeFile = (index) => {
        setSelectedFiles(previous =>
            previous.filter((_, i) => i !== index)
        );
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setValidationErrors([]);

        if (selectedFiles.length === 0) {
            setValidationErrors([
                "Please select at least one PDF file."
            ]);
            return;
        }

        const formData = new FormData();

        selectedFiles.forEach(file => {
            formData.append("files", file);
        });

        try {
            const response =
                await convertMutation.mutateAsync(formData);

            const blob = response.data;



            const contentDisposition = response.headers["content-disposition"];

            const fileNameMatch = contentDisposition?.match(
                /filename\*?=(?:UTF-8''|"?)([^";]+)/i
            );

            let fileName = fileNameMatch
                ? decodeURIComponent(fileNameMatch[1].replace(/"$/, ""))
                : "KONE_Logistics_Upload.xlsx";

            

            const match = contentDisposition?.match(
                /filename\*?=(?:UTF-8''|")?([^";]+)"?/i
            );

            if (match?.[1]) {
                fileName = decodeURIComponent(
                    match[1].replace(/"/g, "")
                );
            }

            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = downloadUrl;
            link.download = fileName;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(downloadUrl);

            toast.success("Excel file generated successfully!");
            setSelectedFiles([]);
        }

        catch (error) {
            console.error(error);

            let message = "PDF conversion failed. Please try again.";

            const responseData = error?.response?.data;

            if (responseData instanceof Blob) {
                try {
                    const errorText = await responseData.text();
                    const errorJson = JSON.parse(errorText);

                    message =
                        errorJson.message ||
                        errorJson.title ||
                        message;
                } catch {
                    // Keep the default error message.
                }
            } else {
                message =
                    responseData?.message ||
                    responseData?.title ||
                    message;
            }

            setValidationErrors([message]);
        }
    };

    const formatFileSize = (size) => {
        return `${(size / 1024 / 1024).toFixed(2)} MB`;
    };

    return (
        <div className="space-y-4">
            <div className="max-w-5xl mx-auto">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

                    {/* Header */}

                    <div className="border-b border-gray-200 px-6 py-4">
                        <h2 className="text-2xl font-semibold text-gray-800">
                            KONE Packing List Conversion
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Upload KONE packing list PDFs and convert them
                            into the Logistics Excel upload format.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="px-6 py-5 space-y-5"
                    >
                        {/* PDF Upload */}

                        <div className="border border-gray-200 rounded-2xl p-5">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                Upload Packing List PDFs
                            </h3>

                            <p className="text-sm text-gray-500 mb-4">
                                Select one or more PDF files belonging to
                                the same Sales Order Number.
                            </p>

                            <label
                                htmlFor="packing-list-files"
                                className="flex flex-col items-center justify-center
                                border-2 border-dashed border-gray-300
                                rounded-xl p-8 cursor-pointer
                                hover:border-blue-500 hover:bg-blue-50
                                transition"
                            >
                                <svg
                                    className="w-10 h-10 text-gray-400 mb-3"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.5"
                                        d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"
                                    />
                                </svg>

                                <span className="text-sm font-medium text-gray-700">
                                    Click to select PDF files
                                </span>

                                <span className="text-xs text-gray-500 mt-1">
                                    PDF files only
                                </span>

                                <input
                                    id="packing-list-files"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    multiple
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                            </label>

                            {/* Selected Files */}

                            {selectedFiles.length > 0 && (
                                <div className="mt-5 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-gray-700">
                                            Selected Files
                                        </h4>

                                        <span className="text-sm text-gray-500">
                                            {selectedFiles.length} file(s)
                                        </span>
                                    </div>

                                    {selectedFiles.map((file, index) => (
                                        <div
                                            key={`${file.name}-${file.size}-${index}`}
                                            className="flex items-center justify-between
                                            border border-gray-200 rounded-lg
                                            px-4 py-3"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="bg-red-50 text-red-600
                                                rounded-lg p-2">
                                                    <svg
                                                        className="w-6 h-6"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.5"
                                                            d="M7 3h7l5 5v13H7a2 2 0 01-2-2V5a2 2 0 012-2z M14 3v5h5"
                                                        />
                                                    </svg>
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-gray-800 truncate">
                                                        {file.name}
                                                    </p>

                                                    <p className="text-xs text-gray-500">
                                                        {formatFileSize(file.size)}
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                disabled={convertMutation.isPending}
                                                className="text-red-500 hover:text-red-700
                                                text-sm font-medium ml-3"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Information */}

                        <div className="bg-blue-50 border border-blue-100
                        rounded-xl p-4">
                            <h4 className="font-semibold text-blue-800 mb-2">
                                Important Information
                            </h4>

                            <ul className="list-disc list-inside text-sm
                            text-blue-700 space-y-1">
                                <li>
                                    All selected PDFs must belong to the same
                                    Sales Order Number.
                                </li>
                                <li>
                                    Multiple PDFs will be combined into one
                                    Excel file.
                                </li>
                                <li>
                                    Equipment Number will use the Sales Order
                                    Number if it is missing in the PDF.
                                </li>
                                <li>
                                    Uploaded PDFs are temporarily stored and
                                    deleted after processing.
                                </li>
                            </ul>
                        </div>

                        {/* Validation Errors */}

                        {validationErrors.length > 0 && (
                            <div className="border border-red-200 bg-red-50
                            rounded-xl p-4">
                                <h4 className="font-semibold text-red-700 mb-2">
                                    Validation Errors
                                </h4>

                                <ul className="list-disc list-inside
                                text-sm text-red-600 space-y-1">
                                    {validationErrors.map((error, index) => (
                                        <li key={index}>{error}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Buttons */}

                        <div className="flex justify-end gap-3 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate(-1)}
                                disabled={convertMutation.isPending}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={
                                    convertMutation.isPending ||
                                    selectedFiles.length === 0
                                }
                            >
                                {convertMutation.isPending
                                    ? "Converting..."
                                    : "Convert to Excel"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}