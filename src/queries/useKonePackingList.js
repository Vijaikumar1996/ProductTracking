
import { useMutation } from "@tanstack/react-query";
import { convertKonePackingList } from "../services/konePackingListService";

export const useConvertKonePackingList = () => {
    return useMutation({
        mutationFn: convertKonePackingList,
    });
};