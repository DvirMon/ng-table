- `withGrouping` with `aggregate`, plus `withTree()` without `parentId` to
  collapse.
- `tree.expand(groupIds())`, because groups start closed.
- A group row has `data: null`.
- Likely mistake: using `withExpansion` to collapse groups.
