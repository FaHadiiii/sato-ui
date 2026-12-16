# Sato UI design principles

## Give the primary action the strongest emphasis

Use button variants to show which action advances the task. Keep supporting actions nearby and use explicit verbs for visible labels.

**Recommended:** Use a primary Save changes button with a secondary Cancel button.

**Avoid:** Give Save changes and Cancel the same primary emphasis.

## Keep field labels and errors attached

Use one field-aware control inside a Sato Field. Keep the label visible while the user types and place validation feedback next to the input it describes.

**Recommended:** Use Field with a Project name label and an inline error that explains how to fix the value.

**Avoid:** Use the input placeholder as the only visible label and show an error in a separate notice.

## Use themed surfaces and readable type

Use Sato semantic utilities for backgrounds, text, and borders. Give the title a stronger ink color than its supporting copy. Verify the same hierarchy in light and dark mode.

**Recommended:** Use a Sato Card with a compact heading and subtle supporting text that follows the active theme.

**Avoid:** Hard-code a white panel and fixed text colors inside a dark section.

## Make empty states actionable

Explain what is missing and offer a next action when one is available. Match the action to the screen, such as creating the first project or clearing a filter.

**Recommended:** Use Empty to explain why the project list is empty and offer Create project.

**Avoid:** Show a generic No results message for a project list that has never had any items.

## Align controls that work together

Match the height of an input and its adjacent action. Sato's default Input, Select, and medium Button are 2rem tall. Use the small Button for compact row actions and the large Button when the layout calls for a larger control.

**Recommended:** Put a default Input beside a medium Button in a filter bar.

**Avoid:** Put a large Button beside a default Input in the same filter bar.

## Use radius tokens by role

Use `rounded-sato-sm` for small details such as menu rows, `rounded-sato-control` for inputs and buttons, and `rounded-sato-card` for panels. The default theme uses 4px, 6px, and 10px respectively at a 16px root font size. Let Sato components supply their own radii when composing them.

**Recommended:** Place a standard Input inside a Card so the outer panel and inner control use their respective radii.

**Avoid:** Override an ordinary Card with square corners and round its Input into a pill.

## Use spacing to group related content

Keep a heading close to its description. Leave more space before the next field group, section, or action area. Use the app's existing spacing scale and preserve this relationship as the layout wraps.

**Recommended:** In a settings panel, use a small gap between the heading and description, with a larger gap before the action.

**Avoid:** Put a large gap between the heading and its description, then tuck the action directly beneath the description.
