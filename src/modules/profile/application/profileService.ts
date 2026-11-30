import { ProfileData, UserProfileUpdateFields } from '../../../interface/index.js';
import { broadcast } from '@server';
import { executeQuery, generateUpdateQuery } from '../../../utils/index.js';
import { countSuccessfulVacancies } from '../../vacancies/index.js';
import { DEFAULT_BOARD_FLAGS, normalizeBoardFlags } from '../domain/boardFlags.js';
import { deriveUserRank } from '../domain/deriveUserRank.js';
import { invalidateUserProfileCache, userProfileCache } from '../infra/profileCache.js';

async function createUserProfile(userId: string): Promise<void> {
    const query = `
        INSERT INTO profiles (
            first_name, last_name, avatar, balance, spin_count, successful_responses_count, current_status, user_id, board_flags, updated_at
        )
        VALUES ($1, $2, $3, 0, 0, 0, 'inactive', $4, $5::jsonb, NOW())
        RETURNING id;
    `;
    const values = ['Имя', 'Фамилия', '', userId, JSON.stringify(DEFAULT_BOARD_FLAGS)];

    await executeQuery(query, values);

    broadcast(`Profile has been successfully created for user ${userId}`);
}

export async function getUserProfile(userId: string): Promise<ProfileData> {
    const userIdStr = userId.toString();

    if (userProfileCache.has(userIdStr)) {
        return userProfileCache.get(userIdStr)!;
    }

    const query = `SELECT * FROM profiles WHERE user_id = $1 LIMIT 1;`;
    const result = await executeQuery(query, [userId]);
    if (result.length === 0) {
        await createUserProfile(userId);
        return await getUserProfile(userId);
    }

    const userProfile = result[0] as ProfileData;
    userProfile.board_flags = normalizeBoardFlags(userProfile.board_flags);
    userProfile.rank = deriveUserRank(
        Number(userProfile.successful_responses_count) || 0,
        Number(userProfile.spin_count) || 0,
    );
    userProfileCache.set(userIdStr, userProfile);
    return userProfile;
}

export async function updateUserProfile(profileData: UserProfileUpdateFields, user_id: string): Promise<void> {
    const payload = { ...profileData } as Record<string, unknown>;
    if (payload.board_flags != null) {
        payload.board_flags = JSON.stringify(normalizeBoardFlags(payload.board_flags));
    }
    const { query, values } = generateUpdateQuery('profiles', payload, 'user_id', user_id);
    const result = await executeQuery(query, values);
    invalidateUserProfileCache(user_id);
    return result[0];
}

export async function deleteUserProfile(userId: string): Promise<void> {
    const query = `DELETE FROM profiles WHERE user_id = $1`;
    await executeQuery(query, [userId]);
    invalidateUserProfileCache(userId);
}

export async function incrementSpinCount(userId: string): Promise<void> {
    const query = `
        UPDATE profiles
        SET spin_count = spin_count + 1, updated_at = NOW()
        WHERE user_id = $1;
    `;

    await executeQuery(query, [userId]);
    invalidateUserProfileCache(userId);
}

export async function updateSuccessfulResponsesCount(userId: string): Promise<void> {
    const successfulResponsesCount = await countSuccessfulVacancies(userId);

    const updateQuery = `
        UPDATE profiles
        SET successful_responses_count = $1
        WHERE user_id = $2;
    `;

    await executeQuery(updateQuery, [successfulResponsesCount, userId]);
    invalidateUserProfileCache(userId);
}
