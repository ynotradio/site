import * as migration_20260111_021023 from './20260111_021023';
import * as migration_20260303_185500_add_link_url_to_posts from './20260303_185500_add_link_url_to_posts';
import * as migration_20260308_033000_add_slug_to_cdoftheweek from './20260308_033000_add_slug_to_cdoftheweek';
import * as migration_20260313_191847_add_mrm_tables from './20260313_191847_add_mrm_tables';
import * as migration_20260504_020436_slug_field_consistency from './20260504_020436_slug_field_consistency';
import * as migration_20260505_140811_concert_title_richtext from './20260505_140811_concert_title_richtext';
import * as migration_20260508_152000_concert_artists_text from './20260508_152000_concert_artists_text';
import * as migration_20260509_172217_cdoftheweek_ondemand_search_text from './20260509_172217_cdoftheweek_ondemand_search_text';
import * as migration_20260511_024334 from './20260511_024334';
import * as migration_20260511_154500_add_cdotw_artist_url from './20260511_154500_add_cdotw_artist_url';
import * as migration_20260606_201414_add_top11_payload_collections from './20260606_201414_add_top11_payload_collections';
import * as migration_20260701_170648_add_top11_vote_dedup_and_lookback from './20260701_170648_add_top11_vote_dedup_and_lookback';
import * as migration_20260701_172922_add_top11_contestant_dedup from './20260701_172922_add_top11_contestant_dedup';
import * as migration_20260701_203840_add_top11_recording_fields_and_drop_title from './20260701_203840_add_top11_recording_fields_and_drop_title';
import * as migration_20260701_221242_add_top11_display_title from './20260701_221242_add_top11_display_title';
import * as migration_20260703_000000_add_pages_collection from './20260703_000000_add_pages_collection';
import * as migration_20260704_000000_add_top11_votes_voterkey_field from './20260704_000000_add_top11_votes_voterkey_field';
import * as migration_20260705_000000_drop_top11_recording_fields from './20260705_000000_drop_top11_recording_fields';
import * as migration_20260706_202828_add_top11_contests_nominees from './20260706_202828_add_top11_contests_nominees';
import * as migration_20260706_210000_add_top11_votes_nominee_constraint from './20260706_210000_add_top11_votes_nominee_constraint';
import * as migration_20260706_220000_relax_top11_votes_voterkey_uniqueness from './20260706_220000_relax_top11_votes_voterkey_uniqueness';
import * as migration_20260920_000000_add_top11_votes_open_status_constraint from './20260920_000000_add_top11_votes_open_status_constraint';
import * as migration_20260925_000000_drop_top11_winner_lookback_settings from './20260925_000000_drop_top11_winner_lookback_settings';
import * as migration_20260925_010000_add_top11_winner_draws_contestant_phone from './20260925_010000_add_top11_winner_draws_contestant_phone';
import * as migration_20260405_000000_add_year_end_poll_tables from './20260405_000000_add_year_end_poll_tables';
import * as migration_20260905_000000_add_editor_events_collection from './20260905_000000_add_editor_events_collection';
import * as migration_20260922_000000_add_payload_3_90_columns from './20260922_000000_add_payload_3_90_columns';
import * as migration_20260919_000000_add_pages_content_type from './20260919_000000_add_pages_content_type';
import * as migration_20261113_000000_year_end_poll_cutover_schema from './20261113_000000_year_end_poll_cutover_schema';
import * as migration_20261113_010000_year_end_staff_picks from './20261113_010000_year_end_staff_picks';
import * as migration_20261126_000000_year_end_query_preset_collections from './20261126_000000_year_end_query_preset_collections';
import * as migration_20261126_010000_drop_year_end_category_voting_window from './20261126_010000_drop_year_end_category_voting_window';
import * as migration_20261127_000000_year_end_staff_picks_orderable from './20261127_000000_year_end_staff_picks_orderable';
import * as migration_20261128_000000_year_end_staff_picks_drafts from './20261128_000000_year_end_staff_picks_drafts';
import * as migration_20261213_000000_add_top11_entries_tied_with_above from './20261213_000000_add_top11_entries_tied_with_above';
import * as migration_20261214_000000_add_top11_contests_results_week_of from './20261214_000000_add_top11_contests_results_week_of';

export const migrations = [
  {
    up: migration_20260111_021023.up,
    down: migration_20260111_021023.down,
    name: '20260111_021023',
  },
  {
    up: migration_20260303_185500_add_link_url_to_posts.up,
    down: migration_20260303_185500_add_link_url_to_posts.down,
    name: '20260303_185500_add_link_url_to_posts',
  },
  {
    up: migration_20260308_033000_add_slug_to_cdoftheweek.up,
    down: migration_20260308_033000_add_slug_to_cdoftheweek.down,
    name: '20260308_033000_add_slug_to_cdoftheweek',
  },
  {
    up: migration_20260313_191847_add_mrm_tables.up,
    down: migration_20260313_191847_add_mrm_tables.down,
    name: '20260313_191847_add_mrm_tables',
  },
  {
    up: migration_20260504_020436_slug_field_consistency.up,
    down: migration_20260504_020436_slug_field_consistency.down,
    name: '20260504_020436_slug_field_consistency',
  },
  {
    up: migration_20260505_140811_concert_title_richtext.up,
    down: migration_20260505_140811_concert_title_richtext.down,
    name: '20260505_140811_concert_title_richtext',
  },
  {
    up: migration_20260508_152000_concert_artists_text.up,
    down: migration_20260508_152000_concert_artists_text.down,
    name: '20260508_152000_concert_artists_text',
  },
  {
    up: migration_20260509_172217_cdoftheweek_ondemand_search_text.up,
    down: migration_20260509_172217_cdoftheweek_ondemand_search_text.down,
    name: '20260509_172217_cdoftheweek_ondemand_search_text',
  },
  {
    up: migration_20260511_024334.up,
    down: migration_20260511_024334.down,
    name: '20260511_024334',
  },
  {
    up: migration_20260511_154500_add_cdotw_artist_url.up,
    down: migration_20260511_154500_add_cdotw_artist_url.down,
    name: '20260511_154500_add_cdotw_artist_url',
  },
  {
    up: migration_20260606_201414_add_top11_payload_collections.up,
    down: migration_20260606_201414_add_top11_payload_collections.down,
    name: '20260606_201414_add_top11_payload_collections',
  },
  {
    up: migration_20260701_170648_add_top11_vote_dedup_and_lookback.up,
    down: migration_20260701_170648_add_top11_vote_dedup_and_lookback.down,
    name: '20260701_170648_add_top11_vote_dedup_and_lookback',
  },
  {
    up: migration_20260701_172922_add_top11_contestant_dedup.up,
    down: migration_20260701_172922_add_top11_contestant_dedup.down,
    name: '20260701_172922_add_top11_contestant_dedup',
  },
  {
    up: migration_20260701_203840_add_top11_recording_fields_and_drop_title.up,
    down: migration_20260701_203840_add_top11_recording_fields_and_drop_title.down,
    name: '20260701_203840_add_top11_recording_fields_and_drop_title',
  },
  {
    up: migration_20260701_221242_add_top11_display_title.up,
    down: migration_20260701_221242_add_top11_display_title.down,
    name: '20260701_221242_add_top11_display_title',
  },
  {
    up: migration_20260703_000000_add_pages_collection.up,
    down: migration_20260703_000000_add_pages_collection.down,
    name: '20260703_000000_add_pages_collection',
  },
  {
    up: migration_20260704_000000_add_top11_votes_voterkey_field.up,
    down: migration_20260704_000000_add_top11_votes_voterkey_field.down,
    name: '20260704_000000_add_top11_votes_voterkey_field',
  },
  {
    up: migration_20260705_000000_drop_top11_recording_fields.up,
    down: migration_20260705_000000_drop_top11_recording_fields.down,
    name: '20260705_000000_drop_top11_recording_fields',
  },
  {
    up: migration_20260706_202828_add_top11_contests_nominees.up,
    down: migration_20260706_202828_add_top11_contests_nominees.down,
    name: '20260706_202828_add_top11_contests_nominees',
  },
  {
    up: migration_20260706_210000_add_top11_votes_nominee_constraint.up,
    down: migration_20260706_210000_add_top11_votes_nominee_constraint.down,
    name: '20260706_210000_add_top11_votes_nominee_constraint',
  },
  {
    up: migration_20260706_220000_relax_top11_votes_voterkey_uniqueness.up,
    down: migration_20260706_220000_relax_top11_votes_voterkey_uniqueness.down,
    name: '20260706_220000_relax_top11_votes_voterkey_uniqueness',
  },
  {
    up: migration_20260920_000000_add_top11_votes_open_status_constraint.up,
    down: migration_20260920_000000_add_top11_votes_open_status_constraint.down,
    name: '20260920_000000_add_top11_votes_open_status_constraint',
  },
  {
    up: migration_20260925_000000_drop_top11_winner_lookback_settings.up,
    down: migration_20260925_000000_drop_top11_winner_lookback_settings.down,
    name: '20260925_000000_drop_top11_winner_lookback_settings',
  },
  {
    up: migration_20260925_010000_add_top11_winner_draws_contestant_phone.up,
    down: migration_20260925_010000_add_top11_winner_draws_contestant_phone.down,
    name: '20260925_010000_add_top11_winner_draws_contestant_phone',
  },
  {
    up: migration_20260405_000000_add_year_end_poll_tables.up,
    down: migration_20260405_000000_add_year_end_poll_tables.down,
    name: '20260405_000000_add_year_end_poll_tables',
  },
  {
    up: migration_20260905_000000_add_editor_events_collection.up,
    down: migration_20260905_000000_add_editor_events_collection.down,
    name: '20260905_000000_add_editor_events_collection',
  },
  {
    up: migration_20260922_000000_add_payload_3_90_columns.up,
    down: migration_20260922_000000_add_payload_3_90_columns.down,
    name: '20260922_000000_add_payload_3_90_columns',
  },
  {
    up: migration_20260919_000000_add_pages_content_type.up,
    down: migration_20260919_000000_add_pages_content_type.down,
    name: '20260919_000000_add_pages_content_type',
  },
  {
    up: migration_20261113_000000_year_end_poll_cutover_schema.up,
    down: migration_20261113_000000_year_end_poll_cutover_schema.down,
    name: '20261113_000000_year_end_poll_cutover_schema',
  },
  {
    up: migration_20261113_010000_year_end_staff_picks.up,
    down: migration_20261113_010000_year_end_staff_picks.down,
    name: '20261113_010000_year_end_staff_picks',
  },
  {
    up: migration_20261126_000000_year_end_query_preset_collections.up,
    down: migration_20261126_000000_year_end_query_preset_collections.down,
    name: '20261126_000000_year_end_query_preset_collections',
  },
  {
    up: migration_20261126_010000_drop_year_end_category_voting_window.up,
    down: migration_20261126_010000_drop_year_end_category_voting_window.down,
    name: '20261126_010000_drop_year_end_category_voting_window',
  },
  {
    up: migration_20261127_000000_year_end_staff_picks_orderable.up,
    down: migration_20261127_000000_year_end_staff_picks_orderable.down,
    name: '20261127_000000_year_end_staff_picks_orderable',
  },
  {
    up: migration_20261128_000000_year_end_staff_picks_drafts.up,
    down: migration_20261128_000000_year_end_staff_picks_drafts.down,
    name: '20261128_000000_year_end_staff_picks_drafts',
  },
  {
    up: migration_20261213_000000_add_top11_entries_tied_with_above.up,
    down: migration_20261213_000000_add_top11_entries_tied_with_above.down,
    name: '20261213_000000_add_top11_entries_tied_with_above',
  },
  {
    up: migration_20261214_000000_add_top11_contests_results_week_of.up,
    down: migration_20261214_000000_add_top11_contests_results_week_of.down,
    name: '20261214_000000_add_top11_contests_results_week_of',
  },
];
