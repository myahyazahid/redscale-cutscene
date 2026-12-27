# Motion and contact

Work from the final evaluated pose including procedural layers. Check bone uniqueness, skin weights, bind transforms and local-to-world conversion. Missing weights or ambiguous mappings preclude finger correction. During approach, lock, lift, carry, support and release use relative prop-space anchors, finite surfaces and per-rig clearance. Verify both hands, thumb opposition, elbow pole, shoulders and reach. Reject unreachable targets with a blocking alternative. Measure foot displacement only over uninterrupted planted intervals. Do not erase intended tremors, impacts, cuts or swing.

Scan every sample even under time pressure. Never interpolate across shot boundaries or missing frames. For a single-frame candidate compare the center to the neighbor midpoint AND check that neighbors follow a continuous path. Inspect adjacent frames and the complete clip. If exact proof is unavailable, report uncertainty.

Optional Python 3 helper, from the skill root
~~~
python -I scripts/inspect.py trace.json
python -I scripts/inspect.py trace.json --patch proposal.json --shot listen
~~~
Input JSON uses id, fps, units (mm, cm, m), columns and frames. Ordered columns are frame, shot, propXYZ, intentionalTremor, footPlanted, footTravel. Frame is an absolute integer. propXYZ has three coordinates. footTravel is a scalar displacement coordinate. Patch JSON is an array of frame, axis (zero-based), value records in source units. The second invocation validates scope and applies in memory. It never writes. The isolated spike heuristic needs close neighbors. It does not certify arbitrary curves or skinned geometry.

Report measured peak travel without grading it when the host has no stance tolerance. Use --foot-mm only with a host limit. The optional --limit-mm spike threshold defaults to 20 for screening, not acceptance. Do not infer that a changed gesture was lost.
