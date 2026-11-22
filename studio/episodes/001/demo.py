"""Run the sorted-list lookup shown in Studio Episode 001."""


def binary_search(values, target):
    first, last = 0, len(values) - 1
    comparisons = []
    while first <= last:
        middle = (first + last) // 2
        value = values[middle]
        comparisons.append(value)
        if value == target:
            return middle, comparisons
        if value < target:
            first = middle + 1
        else:
            last = middle - 1
    return None, comparisons


if __name__ == "__main__":
    numbers = [3, 7, 11, 18, 23, 31, 42]
    index, probes = binary_search(numbers, 23)
    if (index, probes) != (4, [18, 31, 23]):
        raise RuntimeError(f"Unexpected match result: {index}, {probes}")
    if binary_search(numbers, 24) != (None, [18, 31, 23]) or binary_search([], 23) != (None, []):
        raise RuntimeError("Missing-value or empty-list behavior is incorrect")
    print(f"23 was found at zero-based index {index}. Probes: {probes}")
