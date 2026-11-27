\set signals `cat /seed/signals.json`

INSERT INTO client_signals (client_id, signals, alerts)
SELECT key, value -> 'signals', value -> 'alerts'
FROM jsonb_each((:'signals')::jsonb -> 'clients');

INSERT INTO deal_features (deal_id, features)
SELECT key, value
FROM jsonb_each((:'signals')::jsonb -> 'deals');
