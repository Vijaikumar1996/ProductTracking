
import apiClient from "./apiClient";

export const convertKonePackingList = async (formData) => {
    return await apiClient.post(
        "/kone-packing-list/convert",
        formData,
        {
            responseType: "blob",
        }
    );
};