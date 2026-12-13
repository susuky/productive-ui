# Recipe files

Each UTF-8 JSON file contains one recipe. Try the four files in `samples/`, individually or in succession. Recipes use a stable string `id`, a string `title`, a positive integer `servings` for the original yield and an `ingredients` array.

| Ingredient field | Value |
| --- | --- |
| `itemId` | Stable string identifying the ingredient across recipes |
| `name` | Display name, which can repeat for distinct items |
| `variant` | Human-readable variety or preparation, possibly the empty string |
| `quantity` | Positive JSON number for the full original yield |
| `unit` | One of `g`, `ml`, `個` |

Scale each line by the planned servings divided by its original yield. Group on both `itemId` and `unit`. A fresh mushroom sold by weight and a fresh mushroom sold by count need separate rows. Keep fractional amounts including counts. Show the variety when present.

Download a UTF-8 shopping CSV with a header of `itemId,name,variant,quantity,unit` and one row per group. Quantity is a decimal number without a unit suffix. Row order is free. The recipe download uses the original single-recipe schema and original amounts. A separate portable JSON work file can use any internal layout that carries the entire recipe collection, current plan, planned servings and active recipe.
