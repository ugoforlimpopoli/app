## MODIFIED Requirements

### Requirement: Room code
The room code SHALL be generated once, when the app first starts, and SHALL stay fixed until an admin regenerates it. Only admins SHALL be able to read the check-in URL `/checkin?k=<code>`, download its print-ready QR image (PNG/SVG), or regenerate the code. The same requests from a volunteer who is not an admin SHALL be rejected with `admin` and change nothing. Requests with no sign-in SHALL be rejected with `login`.

#### Scenario: Code regenerated
- **WHEN** an admin regenerates the room code
- **THEN** check-ins with the old code are rejected with `bad_code`

#### Scenario: Volunteer tries to regenerate
- **WHEN** a signed-in volunteer who is not an admin asks to regenerate the room code
- **THEN** the request is rejected with `admin` and check-ins with the current code still succeed

#### Scenario: Volunteer asks for the QR
- **WHEN** a signed-in volunteer who is not an admin requests the check-in URL or the QR image
- **THEN** the request is rejected with `admin` and no code is revealed

#### Scenario: Code survives restarts
- **WHEN** the app restarts
- **THEN** the room code is unchanged
