export type ListCardProps<T> = {
    title: string;
    items: T[] | undefined;
    isLoading: boolean;
    isError: boolean;
    emptyText: string;
    renderItem: (item: T) => React.ReactNode;
};