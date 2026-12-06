import React from "react";
import { ReactComponent as FemaleIcon } from "../../assets/illustrations/female-illus.svg";
import { ReactComponent as MaleIcon } from "../../assets/illustrations/male-illus.svg";
import { Link } from "react-router-dom";
import { safeJsonParse } from "../../utils.js";
import { normalizeGender } from "../../utils/gender.js";

const SettingsHeader = ({ childId, child }) => {
	const user = localStorage.getItem("user");
	const userObject = safeJsonParse(user, {});
	const gender = normalizeGender(child?.gender);

	return (
		<div className="flex flex-col sm:flex-row items-center sm:items-end justify-between py-8 gap-4">
			<div className="flex flex-col sm:flex-row sm:justify-start items-center gap-4">
				<div className="flex items-center justify-center h-[155px] w-[155px] rounded-full border border-[#0000000d] bg-white box-shadow-profile z-30 relative overflow-hidden">
					{gender === "MALE" ? (
						<MaleIcon className="w-24 h-24 z-40" />
					) : gender === "FEMALE" ? (
						<FemaleIcon className="w-24 h-24 z-40" />
					) : null}
				</div>

				<div className="flex flex-col gap-1">
					<p className="text-[#2D133A] text-2xl font-bold">{child.fullName}</p>
					{(child?.displayId || child?.displayID) && (
						<p className="text-sm font-semibold text-[#8B6B9B] select-all">
							ID: <span className="text-[#2D133A] font-mono font-bold">{child?.displayId || child?.displayID}</span>
						</p>
					)}
					<p className="text-[#667085]">{userObject?.email}</p>
				</div>
			</div>

			<div className="flex items-center gap-3 self-center sm:self-end">
				<Link
					to={`/profile/${childId}`}
					className="hover:bg-[#a37eff] bg-[#BA9FFE] rounded-lg h-11 text-white font-medium box-shadow-style px-5 flex items-center gap-2"
				>
					View Profile
				</Link>
			</div>
		</div>
	);
};

export default SettingsHeader;
