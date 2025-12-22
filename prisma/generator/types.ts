export interface DatabaseSeederGeneratorInterface<T> {
    data: Partial<T>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    generate(...args: any): T
}