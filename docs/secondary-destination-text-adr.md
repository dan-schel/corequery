# Secondary destination text (ADR)

## Problem

Secondary destination text could in future depend on user settings, and generally it's the frontend's responsibility to format strings. However, consumer apps own the rules for when secondary destination text is needed, and if so, what it says.

User settings will likely want to modify the structure of the primary/secondary text, i.e.:

- A train at Clayton heading to Watergardens:
  - Watergardens via Town Hall
  - Town Hall, then Watergardens
  - Watergardens (Town Hall is implied?)
  - Watergardens via Metro Tunnel

- A train at South Yarra going to Flinders Street via the City Loop:
  - Flinders Street via City Loop
  - City Loop, then Flinders Street
  - City Loop
  - City Loop (anticlockwise)

- A train at Richmond going to Flinders Street, then forming a new service via the City Loop:
  - Parliament via Flinders Street
  - City Loop via Flinders Street
  - Flinders Street, then Parliament
  - Flinders Street, then City Loop
  - City Loop (clockwise)

(I'm not saying all these options should/will be made available, just that each can be considered _reasonable_.)

## Options

(1) Codify rules in such a way that they can be passed to the frontend via FODA (i.e. as JSON).

    It becomes the frontend's responsibility to interpret those rules, apply them to all fetched departures, and therefore calculate the secondary destination text. It can do so with the user settings available at the time of calculating the text, to enable different formatting schemes.

(2) Calculate secondary destination text on the server, and pass it to the frontend as a pre-formed string in the departures API.

    This means the consumer app can simply define a function which takes a departure and output an optional string, meaning no method of codifying rules is required.

    To enable differing formatting schemes (controlled by user settings), the departures API can be modified to return versions for each formatting scheme, and the frontend simply selects the appropriate version based on the user's settings when it receives them.

## Decision

I have chosen option 2.

Option 1 is closer to how TrainQuery v3 did things, and I initially prototyped option 1 for CoreQuery, but it added a lot of complexity (i.e. coming up with a filter expression language, similar to that used for departure filtering, but this time parsed/interpreted by the frontend).

This is due to complex rules that TrainQuery already has need for, like:

- only show 'via Flinders Street' if the train stops there, and has a connecting service (so that it doesn't show for Gippsland services)
- only show 'via Geelong' if the train stops there, and is an outbound service" (i.e. it'd need to check the service tags)

Option 2 is simple to implement, and while I initially thought it would be a blocker for user controlled formatting (the idea to return multiple versions didn't occur to me), it isn't.
